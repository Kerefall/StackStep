package store

import (
	"context"
	"log/slog"
	"time"
)

// Hit засчитывает обращение по ключу в окне длиной window. Возвращает 0, если оно в пределах max,
// иначе время до конца окна. Один upsert, поэтому параллельные экземпляры не превышают лимит.
func (s *Store) Hit(ctx context.Context, key []byte, max int, window time.Duration) (time.Duration, error) {
	var hits int
	var left float64
	err := s.pool.QueryRow(ctx, `INSERT INTO rate_limits AS r (key, hits, reset_at) VALUES ($1, 1, now() + $3::interval)
		ON CONFLICT (key) DO UPDATE SET
			hits = CASE WHEN r.reset_at <= now() THEN 1 ELSE least(r.hits, $2::int) + 1 END,
			reset_at = CASE WHEN r.reset_at <= now() THEN excluded.reset_at ELSE r.reset_at END
		RETURNING hits, extract(epoch FROM reset_at - now())::float8`, key, max, window).Scan(&hits, &left)
	if err != nil {
		return 0, err
	}
	// Новое окно — повод убрать порцию просроченных строк. Ошибка уборки на ответ не влияет.
	if hits == 1 {
		if _, err := s.pool.Exec(ctx, `DELETE FROM rate_limits WHERE key IN (
			SELECT key FROM rate_limits WHERE reset_at <= now() LIMIT 100 FOR UPDATE SKIP LOCKED)`); err != nil {
			slog.Warn("не удалось убрать старые счётчики", "err", err)
		}
	}
	if hits <= max {
		return 0, nil
	}
	return time.Duration(left*float64(time.Second)) + time.Nanosecond, nil
}
