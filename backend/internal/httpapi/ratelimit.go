package httpapi

import (
	"net/http"
	"strconv"
	"sync"
	"time"
)

const maxLimitKeys = 10_000

// limiter — счётчик с фиксированным окном и ограниченным числом ключей.
type limiter struct {
	mu     sync.Mutex
	max    int
	window time.Duration
	hits   map[string]hit
	now    func() time.Time
}

type hit struct {
	count int
	reset time.Time
}

func newLimiter(max int, window time.Duration) *limiter {
	return &limiter{max: max, window: window, hits: map[string]hit{}, now: time.Now}
}

// allow возвращает 0, если запрос разрешён, иначе время до сброса окна.
func (l *limiter) allow(key string) time.Duration {
	l.mu.Lock()
	defer l.mu.Unlock()
	now := l.now()
	h, found := l.hits[key]
	if !found || !now.Before(h.reset) {
		if !found && len(l.hits) >= maxLimitKeys {
			l.evict(now)
		}
		h = hit{reset: now.Add(l.window)}
	}
	if h.count >= l.max {
		return h.reset.Sub(now)
	}
	h.count++
	l.hits[key] = h
	return 0
}

// evict убирает просроченные ключи, а если таких мало — ещё и произвольные, освобождая десятую часть.
func (l *limiter) evict(now time.Time) {
	for k, h := range l.hits {
		if !now.Before(h.reset) {
			delete(l.hits, k)
		}
	}
	for k := range l.hits {
		if len(l.hits) <= maxLimitKeys*9/10 {
			return
		}
		delete(l.hits, k)
	}
}

type limits struct {
	loginIP, loginEmail, registerIP, registerEmail, resetIP, mergeUser *limiter
}

// Лимиты по IP щедрые: класс учеников может сидеть за одним адресом.
func newLimits() limits {
	return limits{
		loginIP:       newLimiter(60, 10*time.Minute),
		loginEmail:    newLimiter(10, 15*time.Minute),
		registerIP:    newLimiter(60, time.Hour),
		registerEmail: newLimiter(10, 15*time.Minute),
		resetIP:       newLimiter(20, 15*time.Minute),
		mergeUser:     newLimiter(60, 10*time.Minute),
	}
}

func limited(w http.ResponseWriter, l *limiter, key string) error {
	wait := l.allow(key)
	if wait == 0 {
		return nil
	}
	w.Header().Set("Retry-After", strconv.Itoa(int(wait.Seconds())+1))
	return &apiError{http.StatusTooManyRequests, "rate_limited", "Слишком много попыток, подождите несколько минут"}
}
