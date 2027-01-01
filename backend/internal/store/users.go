package store

import (
	"context"
	"crypto/sha256"
	"errors"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
)

type User struct {
	ID    int64  `json:"id"`
	Email string `json:"email"`
	Name  string `json:"name"`
	Role  string `json:"role"`
}

type AdminUser struct {
	User
	CreatedAt      time.Time `json:"createdAt"`
	CompletedSteps int       `json:"completedSteps"`
}

func hashToken(token string) []byte {
	h := sha256.Sum256([]byte(token))
	return h[:]
}

func (s *Store) CreateUser(ctx context.Context, email, name, passwordHash string) (User, error) {
	u := User{Email: email, Name: name, Role: "student"}
	err := s.pool.QueryRow(ctx, `INSERT INTO users (email, name, password_hash) VALUES ($1, $2, $3) RETURNING id`,
		email, name, passwordHash).Scan(&u.ID)
	return u, mapErr(err)
}

func (s *Store) UserByEmail(ctx context.Context, email string) (u User, passwordHash string, err error) {
	err = s.pool.QueryRow(ctx, `SELECT id, email, name, role, password_hash FROM users WHERE email = $1`, email).
		Scan(&u.ID, &u.Email, &u.Name, &u.Role, &passwordHash)
	return u, passwordHash, mapErr(err)
}

func (s *Store) UserBySession(ctx context.Context, token string) (User, error) {
	var u User
	var stale bool
	err := s.pool.QueryRow(ctx, `SELECT u.id, u.email, u.name, u.role, u.last_active_at < now() - interval '1 hour'
		FROM sessions s JOIN users u ON u.id = s.user_id
		WHERE s.token_hash = $1 AND s.expires_at > now()`, hashToken(token)).
		Scan(&u.ID, &u.Email, &u.Name, &u.Role, &stale)
	if err != nil {
		return u, mapErr(err)
	}
	if stale {
		_, err = s.pool.Exec(ctx, `UPDATE users SET last_active_at = now() WHERE id = $1`, u.ID)
	}
	return u, err
}

// CreateSession заодно удаляет прежнюю сессию браузера и все просроченные.
func (s *Store) CreateSession(ctx context.Context, userID int64, token, oldToken string, ttl time.Duration) error {
	return s.tx(ctx, func(tx pgx.Tx) error {
		if _, err := tx.Exec(ctx, `DELETE FROM sessions WHERE expires_at < now() OR token_hash = $1`, hashToken(oldToken)); err != nil {
			return err
		}
		if _, err := tx.Exec(ctx, `UPDATE users SET last_active_at = now() WHERE id = $1`, userID); err != nil {
			return err
		}
		_, err := tx.Exec(ctx, `INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)`,
			hashToken(token), userID, time.Now().Add(ttl))
		return err
	})
}

func (s *Store) DeleteSession(ctx context.Context, token string) error {
	_, err := s.pool.Exec(ctx, `DELETE FROM sessions WHERE token_hash = $1`, hashToken(token))
	return err
}

// CreateReset выдаёт новую ссылку сброса и отменяет прежние.
func (s *Store) CreateReset(ctx context.Context, userID int64, token string, expires time.Time) error {
	return s.tx(ctx, func(tx pgx.Tx) error {
		var id int64
		if err := tx.QueryRow(ctx, `SELECT id FROM users WHERE id = $1 FOR UPDATE`, userID).Scan(&id); err != nil {
			return err
		}
		if _, err := tx.Exec(ctx, `DELETE FROM password_resets WHERE user_id = $1 OR expires_at < now()`, userID); err != nil {
			return err
		}
		_, err := tx.Exec(ctx, `INSERT INTO password_resets (token_hash, user_id, expires_at) VALUES ($1, $2, $3)`,
			hashToken(token), userID, expires)
		return err
	})
}

func (s *Store) ResetExists(ctx context.Context, token string) (bool, error) {
	var ok bool
	err := s.pool.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM password_resets WHERE token_hash = $1 AND expires_at > now())`,
		hashToken(token)).Scan(&ok)
	return ok, err
}

// UseReset тратит токен, меняет пароль и завершает все сессии.
func (s *Store) UseReset(ctx context.Context, token, passwordHash string) error {
	return s.tx(ctx, func(tx pgx.Tx) error {
		var userID int64
		if err := tx.QueryRow(ctx, `DELETE FROM password_resets WHERE token_hash = $1 AND expires_at > now() RETURNING user_id`,
			hashToken(token)).Scan(&userID); err != nil {
			return err
		}
		return setPassword(ctx, tx, userID, passwordHash)
	})
}

func setPassword(ctx context.Context, tx pgx.Tx, userID int64, passwordHash string) error {
	for _, q := range []string{
		`DELETE FROM sessions WHERE user_id = $1`,
		`DELETE FROM password_resets WHERE user_id = $1`,
	} {
		if _, err := tx.Exec(ctx, q, userID); err != nil {
			return err
		}
	}
	_, err := tx.Exec(ctx, `UPDATE users SET password_hash = $2 WHERE id = $1`, userID, passwordHash)
	return err
}

// EnsureAdmin создаёт админа, если его нет. Обычный аккаунт с этим email мог завести кто угодно,
// поэтому при повышении он получает заданный пароль и теряет все сессии. Пароль готового админа не меняется.
func (s *Store) EnsureAdmin(ctx context.Context, email string, hash func() (string, error)) (action string, err error) {
	err = s.startupTx(ctx, func(tx pgx.Tx) error {
		var id int64
		var role string
		err := tx.QueryRow(ctx, `SELECT id, role FROM users WHERE email = $1 FOR UPDATE`, email).Scan(&id, &role)
		if err != nil && !errors.Is(err, pgx.ErrNoRows) {
			return err
		}
		if role == "admin" {
			return nil
		}
		h, herr := hash()
		if herr != nil {
			return herr
		}
		if err != nil {
			action = "created"
			_, err = tx.Exec(ctx, `INSERT INTO users (email, name, password_hash, role) VALUES ($1, 'Администратор', $2, 'admin')`, email, h)
			return err
		}
		action = "promoted"
		if err := setPassword(ctx, tx, id, h); err != nil {
			return err
		}
		_, err = tx.Exec(ctx, `UPDATE users SET role = 'admin' WHERE id = $1`, id)
		return err
	})
	return action, err
}

var likeEscaper = strings.NewReplacer(`\`, `\\`, `%`, `\%`, `_`, `\_`)

func (s *Store) ListUsers(ctx context.Context, q string, limit, offset int) ([]AdminUser, int, error) {
	pattern := "%" + likeEscaper.Replace(q) + "%"
	const where = ` WHERE (u.email ILIKE $1 OR u.name ILIKE $1)`
	var total int
	if err := s.pool.QueryRow(ctx, `SELECT count(*) FROM users u`+where, pattern).Scan(&total); err != nil {
		return nil, 0, err
	}
	rows, err := s.pool.Query(ctx, `SELECT u.id, u.email, u.name, u.role, u.created_at,
			(SELECT count(*) FROM progress p WHERE p.user_id = u.id AND p.completed)
		FROM users u`+where+` ORDER BY u.created_at DESC, u.id DESC LIMIT $2 OFFSET $3`, pattern, limit, offset)
	if err != nil {
		return nil, 0, err
	}
	users, err := collect(rows, func(r pgx.Rows, u *AdminUser) error {
		err := r.Scan(&u.ID, &u.Email, &u.Name, &u.Role, &u.CreatedAt, &u.CompletedSteps)
		u.CreatedAt = u.CreatedAt.UTC()
		return err
	})
	return users, total, err
}

// collect всегда возвращает не nil, чтобы в JSON был [], а не null.
func collect[T any](rows pgx.Rows, scan func(pgx.Rows, *T) error) ([]T, error) {
	defer rows.Close()
	out := []T{}
	for rows.Next() {
		var v T
		if err := scan(rows, &v); err != nil {
			return nil, err
		}
		out = append(out, v)
	}
	return out, rows.Err()
}
