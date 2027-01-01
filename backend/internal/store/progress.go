package store

import (
	"context"
	"time"

	"github.com/jackc/pgx/v5"
)

type Progress struct {
	Course    string    `json:"course"`
	Lesson    string    `json:"lesson"`
	Step      string    `json:"step"`
	Completed bool      `json:"completed"`
	Code      *string   `json:"code"`
	UpdatedAt time.Time `json:"updatedAt"`
}

const progressCols = `course_slug, lesson_slug, step_key, completed, code, updated_at`

func scanProgress(r pgx.Row, p *Progress) error {
	err := r.Scan(&p.Course, &p.Lesson, &p.Step, &p.Completed, &p.Code, &p.UpdatedAt)
	p.UpdatedAt = p.UpdatedAt.UTC()
	return err
}

func (s *Store) ListProgress(ctx context.Context, userID int64) ([]Progress, error) {
	rows, err := s.pool.Query(ctx, `SELECT `+progressCols+` FROM progress WHERE user_id = $1
		ORDER BY course_slug, lesson_slug, step_key`, userID)
	if err != nil {
		return nil, err
	}
	return collect(rows, func(r pgx.Rows, p *Progress) error { return scanProgress(r, p) })
}

// SaveProgress пишет прогресс только для существующего шага опубликованного курса.
func (s *Store) SaveProgress(ctx context.Context, userID int64, course, lesson, step string, completed bool, code *string) (Progress, error) {
	var p Progress
	err := scanProgress(s.pool.QueryRow(ctx, `
		INSERT INTO progress (user_id, course_slug, lesson_slug, step_key, completed, code, code_updated_at)
		SELECT $1, c.slug, l.slug, st.key, $5, $6::text, CASE WHEN $6::text IS NOT NULL THEN now() END
		FROM courses c JOIN lessons l ON l.course_id = c.id JOIN steps st ON st.lesson_id = l.id
		WHERE c.slug = $2 AND c.published AND l.slug = $3 AND st.key = $4
		ON CONFLICT (user_id, course_slug, lesson_slug, step_key) DO UPDATE SET
			completed = progress.completed OR EXCLUDED.completed,
			code = COALESCE(EXCLUDED.code, progress.code),
			code_updated_at = COALESCE(EXCLUDED.code_updated_at, progress.code_updated_at),
			updated_at = now()
		RETURNING `+progressCols, userID, course, lesson, step, completed, code), &p)
	return p, mapErr(err)
}

// MergeProgress объединяет прогресс: completed = OR, более новый код побеждает.
// Элементы для несуществующих шагов пропускаются, время из будущего обрезается до текущего.
func (s *Store) MergeProgress(ctx context.Context, userID int64, items []Progress) ([]Progress, error) {
	type key struct{ course, lesson, step string }
	type merged struct {
		Progress
		codeAt *time.Time
	}
	now := time.Now()
	byKey := map[key]*merged{}
	for _, it := range items {
		if it.UpdatedAt.After(now) {
			it.UpdatedAt = now
		}
		if it.UpdatedAt.Before(time.Unix(0, 0)) {
			it.UpdatedAt = time.Unix(0, 0)
		}
		k := key{it.Course, it.Lesson, it.Step}
		m := byKey[k]
		if m == nil {
			m = &merged{Progress: Progress{Course: it.Course, Lesson: it.Lesson, Step: it.Step, UpdatedAt: it.UpdatedAt}}
			byKey[k] = m
		}
		m.Completed = m.Completed || it.Completed
		if it.Code != nil && (m.codeAt == nil || it.UpdatedAt.After(*m.codeAt)) {
			at := it.UpdatedAt
			m.Code, m.codeAt = it.Code, &at
		}
		if it.UpdatedAt.After(m.UpdatedAt) {
			m.UpdatedAt = it.UpdatedAt
		}
	}
	if len(byKey) > 0 {
		var courses, lessons, steps []string
		var completed []bool
		var codes []*string
		var codeAts []*time.Time
		var updated []time.Time
		for k, m := range byKey {
			courses, lessons, steps = append(courses, k.course), append(lessons, k.lesson), append(steps, k.step)
			completed, codes = append(completed, m.Completed), append(codes, m.Code)
			codeAts, updated = append(codeAts, m.codeAt), append(updated, m.UpdatedAt)
		}
		// Сортировка задаёт единый порядок блокировок для параллельных слияний.
		_, err := s.pool.Exec(ctx, `
			INSERT INTO progress (user_id, course_slug, lesson_slug, step_key, completed, code, code_updated_at, updated_at)
			SELECT $1, c.slug, l.slug, st.key, i.completed, i.code, i.code_at, i.updated_at
			FROM unnest($2::text[], $3::text[], $4::text[], $5::bool[], $6::text[], $7::timestamptz[], $8::timestamptz[])
				AS i(course, lesson, step, completed, code, code_at, updated_at)
			JOIN courses c ON c.slug = i.course AND c.published
			JOIN lessons l ON l.course_id = c.id AND l.slug = i.lesson
			JOIN steps st ON st.lesson_id = l.id AND st.key = i.step
			ORDER BY c.slug, l.slug, st.key
			ON CONFLICT (user_id, course_slug, lesson_slug, step_key) DO UPDATE SET
				completed = progress.completed OR EXCLUDED.completed,
				code = CASE WHEN EXCLUDED.code_updated_at > COALESCE(progress.code_updated_at, '-infinity')
					THEN EXCLUDED.code ELSE progress.code END,
				code_updated_at = GREATEST(progress.code_updated_at, EXCLUDED.code_updated_at),
				updated_at = GREATEST(progress.updated_at, EXCLUDED.updated_at)`,
			userID, courses, lessons, steps, completed, codes, codeAts, updated)
		if err != nil {
			return nil, err
		}
	}
	return s.ListProgress(ctx, userID)
}
