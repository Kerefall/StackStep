package store

import (
	"context"

	"github.com/jackc/pgx/v5"

	"github.com/Kerefall/StackStep/backend/internal/content"
)

type AdminCourse struct {
	ID          int64  `json:"id"`
	Slug        string `json:"slug"`
	Title       string `json:"title"`
	Description string `json:"description"`
	Language    string `json:"language"`
	Level       string `json:"level"`
	Published   bool   `json:"published"`
	Edited      bool   `json:"edited"`
	LessonCount int    `json:"lessonCount"`
	StepCount   int    `json:"stepCount"`
}

type AdminCourseFull struct {
	AdminCourse
	Modules []AdminModule `json:"modules"`
}

type AdminModule struct {
	ID      int64                `json:"id"`
	Slug    string               `json:"slug"`
	Title   string               `json:"title"`
	Lessons []AdminLessonSummary `json:"lessons"`
}

type AdminLessonSummary struct {
	ID        int64  `json:"id"`
	Slug      string `json:"slug"`
	Title     string `json:"title"`
	Summary   string `json:"summary"`
	Minutes   int    `json:"minutes"`
	StepCount int    `json:"stepCount"`
}

type AdminLesson struct {
	ID        int64          `json:"id"`
	ModuleID  int64          `json:"moduleId"`
	CourseID  int64          `json:"courseId"`
	Slug      string         `json:"slug"`
	Title     string         `json:"title"`
	Summary   string         `json:"summary"`
	Minutes   int            `json:"minutes"`
	Language  string         `json:"language"`
	StepCount int            `json:"stepCount"`
	Steps     []content.Step `json:"steps"`
}

type CoursePatch struct {
	Slug        *string `json:"slug"`
	Title       *string `json:"title"`
	Description *string `json:"description"`
	Language    *string `json:"language"`
	Level       *string `json:"level"`
	Published   *bool   `json:"published"`
	Edited      *bool   `json:"edited"`
}

type ModulePatch struct {
	Slug  *string `json:"slug"`
	Title *string `json:"title"`
}

type LessonPatch struct {
	Slug     *string `json:"slug"`
	Title    *string `json:"title"`
	Summary  *string `json:"summary"`
	Minutes  *int    `json:"minutes"`
	ModuleID *int64  `json:"moduleId"`
}

type Stats struct {
	Users          int           `json:"users"`
	ActiveUsers7d  int           `json:"activeUsers7d"`
	CompletedSteps int           `json:"completedSteps"`
	Courses        []CourseStats `json:"courses"`
}

type CourseStats struct {
	Slug           string `json:"slug"`
	Title          string `json:"title"`
	Learners       int    `json:"learners"`
	CompletedSteps int    `json:"completedSteps"`
}

func (s *Store) Stats(ctx context.Context) (*Stats, error) {
	var st Stats
	err := s.pool.QueryRow(ctx, `SELECT (SELECT count(*) FROM users),
		(SELECT count(*) FROM users WHERE last_active_at > now() - interval '7 days'),
		(SELECT count(*) FROM progress WHERE completed)`).Scan(&st.Users, &st.ActiveUsers7d, &st.CompletedSteps)
	if err != nil {
		return nil, err
	}
	rows, err := s.pool.Query(ctx, `SELECT c.slug, c.title, count(DISTINCT p.user_id), count(*) FILTER (WHERE p.completed)
		FROM courses c LEFT JOIN progress p ON p.course_slug = c.slug
		GROUP BY c.id ORDER BY c.position, c.id`)
	if err != nil {
		return nil, err
	}
	st.Courses, err = collect(rows, func(r pgx.Rows, c *CourseStats) error {
		return r.Scan(&c.Slug, &c.Title, &c.Learners, &c.CompletedSteps)
	})
	return &st, err
}

const adminCourseSelect = `SELECT c.id, c.slug, c.title, c.description, c.language, c.level, c.published, c.edited, ` +
	counts + ` FROM courses c`

func scanAdminCourse(r pgx.Row, c *AdminCourse) error {
	return r.Scan(&c.ID, &c.Slug, &c.Title, &c.Description, &c.Language, &c.Level, &c.Published, &c.Edited, &c.LessonCount, &c.StepCount)
}

func (s *Store) AdminCourses(ctx context.Context) ([]AdminCourse, error) {
	rows, err := s.pool.Query(ctx, adminCourseSelect+` ORDER BY c.position, c.id`)
	if err != nil {
		return nil, err
	}
	return collect(rows, func(r pgx.Rows, c *AdminCourse) error { return scanAdminCourse(r, c) })
}

func (s *Store) AdminCourse(ctx context.Context, id int64) (*AdminCourseFull, error) {
	return adminCourse(ctx, s.pool, id)
}

func adminCourse(ctx context.Context, q querier, id int64) (*AdminCourseFull, error) {
	var c AdminCourseFull
	if err := scanAdminCourse(q.QueryRow(ctx, adminCourseSelect+` WHERE c.id = $1`, id), &c.AdminCourse); err != nil {
		return nil, mapErr(err)
	}
	rows, err := q.Query(ctx, `SELECT id, slug, title FROM modules WHERE course_id = $1 ORDER BY position, id`, id)
	if err != nil {
		return nil, err
	}
	c.Modules, err = collect(rows, func(r pgx.Rows, m *AdminModule) error {
		m.Lessons = []AdminLessonSummary{}
		return r.Scan(&m.ID, &m.Slug, &m.Title)
	})
	if err != nil {
		return nil, err
	}
	byID := make(map[int64]*AdminModule, len(c.Modules))
	for i := range c.Modules {
		byID[c.Modules[i].ID] = &c.Modules[i]
	}
	rows, err = q.Query(ctx, `SELECT l.module_id, l.id, l.slug, l.title, l.summary, l.minutes,
			(SELECT count(*) FROM steps s WHERE s.lesson_id = l.id)
		FROM lessons l WHERE l.course_id = $1 ORDER BY l.position, l.id`, id)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	for rows.Next() {
		var moduleID int64
		var l AdminLessonSummary
		if err := rows.Scan(&moduleID, &l.ID, &l.Slug, &l.Title, &l.Summary, &l.Minutes, &l.StepCount); err != nil {
			return nil, err
		}
		if m := byID[moduleID]; m != nil {
			m.Lessons = append(m.Lessons, l)
		}
	}
	return &c, rows.Err()
}

func (s *Store) CreateCourse(ctx context.Context, slug, title, description, language, level string) (*AdminCourseFull, error) {
	var out *AdminCourseFull
	err := s.tx(ctx, func(tx pgx.Tx) error {
		var id int64
		err := tx.QueryRow(ctx, `INSERT INTO courses (slug, title, description, language, level, position, edited)
			VALUES ($1, $2, $3, $4, $5, (SELECT COALESCE(max(position), -1) + 1 FROM courses), true) RETURNING id`,
			slug, title, description, language, level).Scan(&id)
		if err != nil {
			return err
		}
		out, err = adminCourse(ctx, tx, id)
		return err
	})
	return out, err
}

// editCourse блокирует курс и помечает его изменённым. Хеш сбрасывается, чтобы после
// edited=false следующий старт вернул содержимое из файлов.
func (s *Store) editCourse(ctx context.Context, id int64, fn func(tx pgx.Tx, slug string) error) error {
	return s.tx(ctx, func(tx pgx.Tx) error {
		var slug string
		if err := tx.QueryRow(ctx, `UPDATE courses SET edited = true, content_hash = NULL WHERE id = $1 RETURNING slug`, id).
			Scan(&slug); err != nil {
			return err
		}
		return fn(tx, slug)
	})
}

func (s *Store) UpdateCourse(ctx context.Context, id int64, p CoursePatch) (*AdminCourseFull, error) {
	var out *AdminCourseFull
	err := s.editCourse(ctx, id, func(tx pgx.Tx, _ string) error {
		c, err := adminCourse(ctx, tx, id)
		if err != nil {
			return err
		}
		old := c.AdminCourse
		set(&c.Slug, p.Slug)
		set(&c.Title, p.Title)
		set(&c.Description, p.Description)
		set(&c.Language, p.Language)
		set(&c.Level, p.Level)
		set(&c.Published, p.Published)
		set(&c.Edited, p.Edited)
		if err := content.CheckCourseMeta(c.Slug, c.Title, c.Description, c.Language, c.Level); err != nil {
			return err
		}
		if c.Language != old.Language {
			var hasCode bool
			if err := tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM lessons l JOIN steps s ON s.lesson_id = l.id
				WHERE l.course_id = $1 AND s.type = 'code')`, id).Scan(&hasCode); err != nil {
				return err
			}
			if hasCode {
				return content.Error("нельзя сменить язык курса, в котором уже есть задачи с кодом")
			}
		}
		if _, err := tx.Exec(ctx, `UPDATE courses SET slug = $2, title = $3, description = $4, language = $5, level = $6,
			published = $7, edited = $8 WHERE id = $1`,
			id, c.Slug, c.Title, c.Description, c.Language, c.Level, c.Published, c.Edited); err != nil {
			return err
		}
		out = c
		return renameProgress(ctx, tx, old.Slug, c.Slug, "", "")
	})
	return out, err
}

// renameProgress переносит прогресс на новый slug курса (или урока, если lesson не пустой).
func renameProgress(ctx context.Context, tx pgx.Tx, oldCourse, newCourse, oldLesson, newLesson string) error {
	if oldCourse == newCourse && oldLesson == newLesson {
		return nil
	}
	_, err := tx.Exec(ctx, `UPDATE progress p SET course_slug = $2, lesson_slug = CASE WHEN $3 = '' THEN p.lesson_slug ELSE $4 END
		WHERE p.course_slug = $1 AND ($3 = '' OR p.lesson_slug = $3)
		AND NOT EXISTS (SELECT 1 FROM progress q WHERE q.user_id = p.user_id AND q.course_slug = $2 AND q.step_key = p.step_key
			AND q.lesson_slug = CASE WHEN $3 = '' THEN p.lesson_slug ELSE $4 END)`,
		oldCourse, newCourse, oldLesson, newLesson)
	return err
}

func set[T any](dst *T, v *T) {
	if v != nil {
		*dst = *v
	}
}

// DeleteCourse запоминает удалённый курс из файлов, чтобы он не вернулся при перезапуске.
func (s *Store) DeleteCourse(ctx context.Context, id int64) error {
	return s.tx(ctx, func(tx pgx.Tx) error {
		var contentSlug *string
		if err := tx.QueryRow(ctx, `DELETE FROM courses WHERE id = $1 RETURNING content_slug`, id).Scan(&contentSlug); err != nil {
			return err
		}
		if contentSlug == nil {
			return nil
		}
		_, err := tx.Exec(ctx, `INSERT INTO deleted_content (content_slug) VALUES ($1) ON CONFLICT DO NOTHING`, *contentSlug)
		return err
	})
}

func (s *Store) CreateModule(ctx context.Context, courseID int64, slug, title string) (*AdminModule, error) {
	m := &AdminModule{Slug: slug, Title: title, Lessons: []AdminLessonSummary{}}
	err := s.editCourse(ctx, courseID, func(tx pgx.Tx, _ string) error {
		return tx.QueryRow(ctx, `INSERT INTO modules (course_id, slug, title, position)
			VALUES ($1, $2, $3, (SELECT COALESCE(max(position), -1) + 1 FROM modules WHERE course_id = $1)) RETURNING id`,
			courseID, slug, title).Scan(&m.ID)
	})
	return m, err
}

// courseOf находит курс модуля или урока; table — только константа из этого файла.
func (s *Store) courseOf(ctx context.Context, table string, id int64) (int64, error) {
	var courseID int64
	err := s.pool.QueryRow(ctx, `SELECT course_id FROM `+table+` WHERE id = $1`, id).Scan(&courseID)
	return courseID, mapErr(err)
}

func (s *Store) UpdateModule(ctx context.Context, id int64, p ModulePatch) (*AdminModule, error) {
	courseID, err := s.courseOf(ctx, "modules", id)
	if err != nil {
		return nil, err
	}
	var out *AdminModule
	err = s.editCourse(ctx, courseID, func(tx pgx.Tx, _ string) error {
		var slug, title string
		if err := tx.QueryRow(ctx, `SELECT slug, title FROM modules WHERE id = $1`, id).Scan(&slug, &title); err != nil {
			return err
		}
		set(&slug, p.Slug)
		set(&title, p.Title)
		if err := content.CheckModuleMeta(slug, title); err != nil {
			return err
		}
		if _, err := tx.Exec(ctx, `UPDATE modules SET slug = $2, title = $3 WHERE id = $1`, id, slug, title); err != nil {
			return err
		}
		c, err := adminCourse(ctx, tx, courseID)
		if err != nil {
			return err
		}
		for i := range c.Modules {
			if c.Modules[i].ID == id {
				out = &c.Modules[i]
			}
		}
		return nil
	})
	return out, err
}

func (s *Store) DeleteModule(ctx context.Context, id int64) error {
	return s.deletePart(ctx, "modules", id)
}
func (s *Store) DeleteLesson(ctx context.Context, id int64) error {
	return s.deletePart(ctx, "lessons", id)
}

func (s *Store) deletePart(ctx context.Context, table string, id int64) error {
	courseID, err := s.courseOf(ctx, table, id)
	if err != nil {
		return err
	}
	return s.editCourse(ctx, courseID, func(tx pgx.Tx, _ string) error {
		tag, err := tx.Exec(ctx, `DELETE FROM `+table+` WHERE id = $1`, id)
		if err == nil && tag.RowsAffected() == 0 {
			return ErrNotFound
		}
		return err
	})
}

func (s *Store) AdminLesson(ctx context.Context, id int64) (*AdminLesson, error) {
	return adminLesson(ctx, s.pool, id)
}

func adminLesson(ctx context.Context, q querier, id int64) (*AdminLesson, error) {
	var l AdminLesson
	err := q.QueryRow(ctx, `SELECT l.id, l.module_id, l.course_id, l.slug, l.title, l.summary, l.minutes, c.language
		FROM lessons l JOIN courses c ON c.id = l.course_id WHERE l.id = $1`, id).
		Scan(&l.ID, &l.ModuleID, &l.CourseID, &l.Slug, &l.Title, &l.Summary, &l.Minutes, &l.Language)
	if err != nil {
		return nil, mapErr(err)
	}
	l.Steps, err = listSteps(ctx, q, id)
	l.StepCount = len(l.Steps)
	return &l, err
}

func (s *Store) CreateLesson(ctx context.Context, moduleID int64, slug, title, summary string, minutes int) (*AdminLesson, error) {
	courseID, err := s.courseOf(ctx, "modules", moduleID)
	if err != nil {
		return nil, err
	}
	var out *AdminLesson
	err = s.editCourse(ctx, courseID, func(tx pgx.Tx, _ string) error {
		var id int64
		err := tx.QueryRow(ctx, `INSERT INTO lessons (course_id, module_id, slug, title, summary, minutes, position)
			SELECT course_id, id, $2, $3, $4, $5, (SELECT COALESCE(max(position), -1) + 1 FROM lessons WHERE module_id = $1)
			FROM modules WHERE id = $1 RETURNING id`, moduleID, slug, title, summary, minutes).Scan(&id)
		if err != nil {
			return err
		}
		out, err = adminLesson(ctx, tx, id)
		return err
	})
	return out, err
}

func (s *Store) UpdateLesson(ctx context.Context, id int64, p LessonPatch) (*AdminLesson, error) {
	courseID, err := s.courseOf(ctx, "lessons", id)
	if err != nil {
		return nil, err
	}
	var out *AdminLesson
	err = s.editCourse(ctx, courseID, func(tx pgx.Tx, courseSlug string) error {
		l, err := adminLesson(ctx, tx, id)
		if err != nil {
			return err
		}
		oldSlug, oldModule := l.Slug, l.ModuleID
		set(&l.Slug, p.Slug)
		set(&l.Title, p.Title)
		set(&l.Summary, p.Summary)
		set(&l.Minutes, p.Minutes)
		set(&l.ModuleID, p.ModuleID)
		if err := content.CheckLessonMeta(l.Slug, l.Title, l.Summary, l.Minutes); err != nil {
			return err
		}
		if l.ModuleID != oldModule {
			var ok bool
			if err := tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM modules WHERE id = $1 AND course_id = $2)`,
				l.ModuleID, courseID).Scan(&ok); err != nil {
				return err
			}
			if !ok {
				return content.Error("урок можно перенести только в модуль того же курса")
			}
			if _, err := tx.Exec(ctx, `UPDATE lessons SET module_id = $2,
				position = (SELECT COALESCE(max(position), -1) + 1 FROM lessons WHERE module_id = $2) WHERE id = $1`,
				id, l.ModuleID); err != nil {
				return err
			}
		}
		if _, err := tx.Exec(ctx, `UPDATE lessons SET slug = $2, title = $3, summary = $4, minutes = $5 WHERE id = $1`,
			id, l.Slug, l.Title, l.Summary, l.Minutes); err != nil {
			return err
		}
		out = l
		return renameProgress(ctx, tx, courseSlug, courseSlug, oldSlug, l.Slug)
	})
	return out, err
}

func (s *Store) ReplaceSteps(ctx context.Context, lessonID int64, steps []content.Step) (*AdminLesson, error) {
	courseID, err := s.courseOf(ctx, "lessons", lessonID)
	if err != nil {
		return nil, err
	}
	var out *AdminLesson
	err = s.editCourse(ctx, courseID, func(tx pgx.Tx, _ string) error {
		l, err := adminLesson(ctx, tx, lessonID)
		if err != nil {
			return err
		}
		normalized, err := content.NormalizeSteps(l.Language, steps)
		if err != nil {
			return err
		}
		if err := replaceSteps(ctx, tx, lessonID, normalized); err != nil {
			return err
		}
		out, err = adminLesson(ctx, tx, lessonID)
		return err
	})
	return out, err
}

var errOrder = content.Error("ids должен содержать каждый элемент ровно один раз")

// OrderCourses не ставит edited: порядок курсов не хранится в файлах контента.
func (s *Store) OrderCourses(ctx context.Context, ids []int64) error {
	return s.tx(ctx, func(tx pgx.Tx) error {
		return reorder(ctx, tx, ids, "courses", "$1::bigint = 0", 0)
	})
}

func (s *Store) OrderModules(ctx context.Context, courseID int64, ids []int64) error {
	return s.editCourse(ctx, courseID, func(tx pgx.Tx, _ string) error {
		return reorder(ctx, tx, ids, "modules", "t.course_id = $1", courseID)
	})
}

func (s *Store) OrderLessons(ctx context.Context, moduleID int64, ids []int64) error {
	courseID, err := s.courseOf(ctx, "modules", moduleID)
	if err != nil {
		return err
	}
	return s.editCourse(ctx, courseID, func(tx pgx.Tx, _ string) error {
		return reorder(ctx, tx, ids, "lessons", "t.module_id = $1", moduleID)
	})
}

func reorder(ctx context.Context, tx pgx.Tx, ids []int64, table, scope string, parent int64) error {
	if ids == nil {
		ids = []int64{}
	}
	tag, err := tx.Exec(ctx, `UPDATE `+table+` t SET position = o.ord
		FROM unnest($2::bigint[]) WITH ORDINALITY AS o(id, ord) WHERE t.id = o.id AND `+scope, parent, ids)
	if err != nil {
		return err
	}
	var total int64
	if err := tx.QueryRow(ctx, `SELECT count(*) FROM `+table+` t WHERE `+scope, parent).Scan(&total); err != nil {
		return err
	}
	if n := tag.RowsAffected(); n != int64(len(ids)) || n != total {
		return errOrder
	}
	return nil
}
