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
	}
}

func (s *Server) limited(w http.ResponseWriter, r *http.Request, l limiter, key string) error {
	// Email и IP в таблицу не попадают, только хеш.
	sum := sha256.Sum256([]byte(l.name + "\x00" + key))
	wait, err := s.store.Hit(r.Context(), sum[:], l.max, l.window)
	if err != nil || wait == 0 {
		return err
	}
	w.Header().Set("Retry-After", strconv.Itoa(int(wait.Seconds())+1))
	return &apiError{http.StatusTooManyRequests, "rate_limited", "Слишком много попыток, подождите несколько минут"}
}
