package httpapi

import (
	"crypto/sha256"
	"net/http"
	"strconv"
	"time"
)

// limiter — окно с фиксированной длиной. Счётчики лежат в PostgreSQL и общие для всех экземпляров сервера.
type limiter struct {
	name   string
	max    int
	window time.Duration
}

type limits struct {
	loginIP, loginEmail, registerIP, registerEmail, resetIP, mergeUser limiter
	// Помощник: сначала короткое окно, чтобы отказ по нему не тратил суточную квоту.
	askGuest, askUser []limiter
	askSite           limiter
}

// Лимиты по IP щедрые: класс учеников может сидеть за одним адресом.
func newLimits() limits {
	return limits{
		loginIP:       limiter{"login_ip", 60, 10 * time.Minute},
		loginEmail:    limiter{"login_email", 10, 15 * time.Minute},
		registerIP:    limiter{"register_ip", 60, time.Hour},
		registerEmail: limiter{"register_email", 10, 15 * time.Minute},
		resetIP:       limiter{"reset_ip", 20, 15 * time.Minute},
		mergeUser:     limiter{"merge_user", 60, 10 * time.Minute},
		askGuest:      []limiter{{"ask_ip", 20, 10 * time.Minute}, {"ask_ip_day", 60, 24 * time.Hour}},
		askUser:       []limiter{{"ask_user", 15, 10 * time.Minute}, {"ask_user_day", 60, 24 * time.Hour}},
		askSite:       limiter{"ask_site", 600, 24 * time.Hour},
	}
}

// hit засчитывает обращение и возвращает время ожидания, если лимит превышен.
func (s *Server) hit(r *http.Request, l limiter, key string) (time.Duration, error) {
	// Email и IP в таблицу не попадают, только хеш.
	sum := sha256.Sum256([]byte(l.name + "\x00" + key))
	return s.store.Hit(r.Context(), sum[:], l.max, l.window)
}

func setRetryAfter(w http.ResponseWriter, wait time.Duration) {
	w.Header().Set("Retry-After", strconv.Itoa(int(wait.Seconds())+1))
}

func (s *Server) limited(w http.ResponseWriter, r *http.Request, l limiter, key string) error {
	wait, err := s.hit(r, l, key)
	if err != nil || wait == 0 {
		return err
	}
	setRetryAfter(w, wait)
	return &apiError{http.StatusTooManyRequests, "rate_limited", "Слишком много попыток, подождите несколько минут"}
}
