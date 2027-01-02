package store

import (
	"context"
	"errors"
	"time"

	"github.com/jackc/pgx/v5"
)

var ErrLastAdmin = errors.New("последний администратор")

// Account — то, что пользователь может выгрузить о себе: без хешей пароля и сессий.
type Account struct {
	Email     string    `json:"email"`
	Name      string    `json:"name"`
	CreatedAt time.Time `json:"createdAt"`
}

func (s *Store) Account(ctx context.Context, userID int64) (a Account, err error) {
	err = s.pool.QueryRow(ctx, `SELECT email, name, created_at FROM users WHERE id = $1`, userID).
		Scan(&a.Email, &a.Name, &a.CreatedAt)
	a.CreatedAt = a.CreatedAt.UTC()
	return a, mapErr(err)
}

func (s *Store) PasswordHash(ctx context.Context, userID int64) (hash string, err error) {
	err = s.pool.QueryRow(ctx, `SELECT password_hash FROM users WHERE id = $1`, userID).Scan(&hash)
	return hash, mapErr(err)
}

// DeleteUser удаляет аккаунт вместе с сессиями, ссылками сброса и прогрессом.
// passwordHash — проверенный хеш: если пароль успели сменить, удаления не будет (ErrNotFound).
func (s *Store) DeleteUser(ctx context.Context, userID int64, passwordHash string) error {
	return s.tx(ctx, func(tx pgx.Tx) error {
		// Админы блокируются в одном порядке: двое последних не могут удалить себя одновременно.
		rows, err := tx.Query(ctx, `SELECT id FROM users WHERE role = 'admin' ORDER BY id FOR UPDATE`)
		if err != nil {
			return err
		}
		admins, err := pgx.CollectRows(rows, pgx.RowTo[int64])
		if err != nil {
			return err
		}
		var role string
		if err := tx.QueryRow(ctx, `SELECT role FROM users WHERE id = $1 AND password_hash = $2 FOR UPDATE`,
			userID, passwordHash).Scan(&role); err != nil {
			return err
		}
		if role == "admin" && len(admins) < 2 {
			return ErrLastAdmin
		}
		for _, q := range []string{
			`DELETE FROM sessions WHERE user_id = $1`,
			`DELETE FROM password_resets WHERE user_id = $1`,
			`DELETE FROM progress WHERE user_id = $1`,
			`DELETE FROM users WHERE id = $1`,
		} {
			if _, err := tx.Exec(ctx, q, userID); err != nil {
				return err
			}
		}
		return nil
	})
}
