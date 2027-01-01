package store

import (
	"context"
	"encoding/json"

	"github.com/jackc/pgx/v5"

	"github.com/Kerefall/StackStep/backend/internal/content"
)

type CourseSummary struct {
	Slug        string `json:"slug"`
	Title       string `json:"title"`
	Description string `json:"description"`
	Language    string `json:"language"`
	Level       string `json:"level"`
	LessonCount int    `json:"lessonCount"`
	StepCount   int    `json:"stepCount"`
}

type CourseOutline struct {
	CourseSummary
	Modules []*OutlineModule `json:"modules"`
}

type OutlineModule struct {
	Slug    string           `json:"slug"`
	Title   string           `json:"title"`
	Lessons []*OutlineLesson `json:"lessons"`
}

type OutlineLesson struct {
	Slug    string        `json:"slug"`
	Title   string        `json:"title"`
	Summary string        `json:"summary"`
	Minutes int           `json:"minutes"`
	Steps   []OutlineStep `json:"steps"`
}

type OutlineStep struct {
	Key   string `json:"key"`
	Type  string `json:"type"`
	Title string `json:"title"`
}

type Ref struct {
	Slug  string `json:"slug"`
	Title string `json:"title"`
}

type LessonView struct {
	Course struct {
		Slug     string `json:"slug"`
		Title    string `json:"title"`
		Language string `json:"language"`
	} `json:"course"`
	Module Ref `json:"module"`
	Lesson struct {
		Slug    string         `json:"slug"`
		Title   string         `json:"title"`
		Summary string         `json:"summary"`
		Minutes int            `json:"minutes"`
		Steps   []content.Step `json:"steps"`
	} `json:"lesson"`
	Prev *Ref `json:"prev"`
	Next *Ref `json:"next"`
}

const counts = `(SELECT count(*) FROM lessons l WHERE l.course_id = c.id),
	(SELECT count(*) FROM lessons l JOIN steps s ON s.lesson_id = l.id WHERE l.course_id = c.id)`

func (s *Store) ListCourses(ctx context.Context) ([]CourseSummary, error) {
	rows, err := s.pool.Query(ctx, `SELECT c.slug, c.title, c.description, c.language, c.level, `+counts+`
		FROM courses c WHERE c.published ORDER BY c.position, c.id`)
	if err != nil {
		return nil, err
	}
	return collect(rows, func(r pgx.Rows, c *CourseSummary) error {
		return r.Scan(&c.Slug, &c.Title, &c.Description, &c.Language, &c.Level, &c.LessonCount, &c.StepCount)
	})
}

func (s *Store) CourseOutline(ctx context.Context, slug string) (*CourseOutline, error) {
	var id int64
	c := &CourseOutline{Modules: []*OutlineModule{}}
	err := s.pool.QueryRow(ctx, `SELECT c.id, c.slug, c.title, c.description, c.language, c.level, `+counts+`
		FROM courses c WHERE c.slug = $1 AND c.published`, slug).
		Scan(&id, &c.Slug, &c.Title, &c.Description, &c.Language, &c.Level, &c.LessonCount, &c.StepCount)
	if err != nil {
		return nil, mapErr(err)
	}
	rows, err := s.pool.Query(ctx, `
		SELECT m.id, m.slug, m.title, l.id, l.slug, l.title, l.summary, l.minutes, st.key, st.type, st.title
		FROM modules m
		LEFT JOIN lessons l ON l.module_id = m.id
		LEFT JOIN steps st ON st.lesson_id = l.id
		WHERE m.course_id = $1
		ORDER BY m.position, m.id, l.position, l.id, st.position, st.id`, id)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var moduleID, lessonID int64
	var mod *OutlineModule
	var les *OutlineLesson
	for rows.Next() {
		var mID int64
		var mSlug, mTitle string
		var lID *int64
		var lSlug, lTitle, lSummary, sKey, sType, sTitle *string
		var lMinutes *int
		if err := rows.Scan(&mID, &mSlug, &mTitle, &lID, &lSlug, &lTitle, &lSummary, &lMinutes, &sKey, &sType, &sTitle); err != nil {
			return nil, err
		}
		if mod == nil || mID != moduleID {
			moduleID = mID
			mod = &OutlineModule{Slug: mSlug, Title: mTitle, Lessons: []*OutlineLesson{}}
			c.Modules = append(c.Modules, mod)
		}
		if lID == nil {
			continue
		}
		if *lID != lessonID {
			lessonID = *lID
			les = &OutlineLesson{Slug: *lSlug, Title: *lTitle, Summary: *lSummary, Minutes: *lMinutes, Steps: []OutlineStep{}}
			mod.Lessons = append(mod.Lessons, les)
		}
		if sKey != nil {
			les.Steps = append(les.Steps, OutlineStep{Key: *sKey, Type: *sType, Title: *sTitle})
		}
	}
	return c, rows.Err()
}

func (s *Store) Lesson(ctx context.Context, course, lesson string) (*LessonView, error) {
	var v LessonView
	var id int64
	var prevSlug, prevTitle, nextSlug, nextTitle *string
	err := s.pool.QueryRow(ctx, `
		SELECT * FROM (
			SELECT l.id, c.slug, c.title, c.language, m.slug, m.title, l.slug AS lesson_slug, l.title, l.summary, l.minutes,
				lag(l.slug) OVER w, lag(l.title) OVER w, lead(l.slug) OVER w, lead(l.title) OVER w
			FROM courses c JOIN lessons l ON l.course_id = c.id JOIN modules m ON m.id = l.module_id
			WHERE c.slug = $1 AND c.published
			WINDOW w AS (ORDER BY m.position, m.id, l.position, l.id)
		) t WHERE lesson_slug = $2`, course, lesson).
		Scan(&id, &v.Course.Slug, &v.Course.Title, &v.Course.Language, &v.Module.Slug, &v.Module.Title,
			&v.Lesson.Slug, &v.Lesson.Title, &v.Lesson.Summary, &v.Lesson.Minutes,
			&prevSlug, &prevTitle, &nextSlug, &nextTitle)
	if err != nil {
		return nil, mapErr(err)
	}
	if prevSlug != nil {
		v.Prev = &Ref{*prevSlug, *prevTitle}
	}
	if nextSlug != nil {
		v.Next = &Ref{*nextSlug, *nextTitle}
	}
	v.Lesson.Steps, err = listSteps(ctx, s.pool, id)
	return &v, err
}

type querier interface {
	Query(ctx context.Context, sql string, args ...any) (pgx.Rows, error)
	QueryRow(ctx context.Context, sql string, args ...any) pgx.Row
}

func listSteps(ctx context.Context, q querier, lessonID int64) ([]content.Step, error) {
	rows, err := q.Query(ctx, `SELECT key, type, title, data FROM steps WHERE lesson_id = $1 ORDER BY position, id`, lessonID)
	if err != nil {
		return nil, err
	}
	return collect(rows, func(r pgx.Rows, s *content.Step) error {
		var data []byte
		err := r.Scan(&s.Key, &s.Type, &s.Title, &data)
		s.Data = json.RawMessage(data)
		return err
	})
}

// replaceSteps заменяет шаги урока, сохраняя id шагов с тем же key.
func replaceSteps(ctx context.Context, tx pgx.Tx, lessonID int64, steps []content.Step) error {
	keys := make([]string, len(steps))
	b := &pgx.Batch{}
	for i, s := range steps {
		keys[i] = s.Key
		b.Queue(`INSERT INTO steps (lesson_id, key, type, title, data, position) VALUES ($1, $2, $3, $4, $5::jsonb, $6)
			ON CONFLICT (lesson_id, key) DO UPDATE SET type = EXCLUDED.type, title = EXCLUDED.title,
				data = EXCLUDED.data, position = EXCLUDED.position`,
			lessonID, s.Key, s.Type, s.Title, string(s.Data), i)
	}
	b.Queue(`DELETE FROM steps WHERE lesson_id = $1 AND key <> ALL($2)`, lessonID, keys)
	return tx.SendBatch(ctx, b).Close()
}
