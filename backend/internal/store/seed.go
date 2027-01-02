package store

import (
	"context"
	"errors"
	"fmt"
	"log/slog"

	"github.com/jackc/pgx/v5"

	"github.com/Kerefall/StackStep/backend/internal/content"
)

// SyncCourse переносит курс из файлов в БД и возвращает, что произошло:
// inserted, updated, unchanged, edited (правили в админке), deleted (удалён в админке), slug_taken.
func (s *Store) SyncCourse(ctx context.Context, c content.Course) (result string, err error) {
	hash, err := c.Hash()
	if err != nil {
		return "", err
	}
	err = s.startupTx(ctx, func(tx pgx.Tx) error {
		var id int64
		var edited bool
		var oldHash *string
		var oldSlug string
		err := tx.QueryRow(ctx, `SELECT id, slug, edited, content_hash FROM courses WHERE content_slug = $1 FOR UPDATE`, c.Slug).
			Scan(&id, &oldSlug, &edited, &oldHash)
		switch {
		case errors.Is(err, pgx.ErrNoRows):
			var deleted, taken bool
			if err := tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM deleted_content WHERE content_slug = $1),
				EXISTS (SELECT 1 FROM courses WHERE slug = $1)`, c.Slug).Scan(&deleted, &taken); err != nil {
				return err
			}
			if deleted {
				result = "deleted"
				return nil
			}
			if taken {
				result = "slug_taken"
				return nil
			}
			result = "inserted"
			if err := tx.QueryRow(ctx, `INSERT INTO courses (slug, title, description, language, level, position, published, content_slug, content_hash)
				VALUES ($1, $2, $3, $4, $5, (SELECT COALESCE(max(position), -1) + 1 FROM courses), true, $1, $6) RETURNING id`,
				c.Slug, c.Title, c.Description, c.Language, c.Level, hash).Scan(&id); err != nil {
				return err
			}
		case err != nil:
			return err
		case edited:
			result = "edited"
			return nil
		case oldHash != nil && *oldHash == hash:
			result = "unchanged"
			return nil
		default:
			result = "updated"
			if _, err := tx.Exec(ctx, `UPDATE courses SET slug = $2, title = $3, description = $4, language = $5, level = $6, content_hash = $7
				WHERE id = $1`, id, c.Slug, c.Title, c.Description, c.Language, c.Level, hash); err != nil {
				return err
			}
			if err := renameProgress(ctx, tx, oldSlug, c.Slug, "", ""); err != nil {
				return err
			}
		}
		return writeModules(ctx, tx, id, c.Modules)
	})
	return result, err
}

// writeModules пишет курс несколькими массовыми запросами: в курсе бывает до сотни уроков.
func writeModules(ctx context.Context, tx pgx.Tx, courseID int64, modules []content.Module) error {
	moduleSlugs, moduleTitles := []string{}, []string{}
	var lSlug, lModule, lTitle, lSummary []string
	var lMinutes, lPos []int32
	var sLesson, sKey, sType, sTitle, sData []string
	var sPos []int32
	for _, m := range modules {
		moduleSlugs, moduleTitles = append(moduleSlugs, m.Slug), append(moduleTitles, m.Title)
		for i, l := range m.Lessons {
			lSlug, lModule = append(lSlug, l.Slug), append(lModule, m.Slug)
			lTitle, lSummary = append(lTitle, l.Title), append(lSummary, l.Summary)
			lMinutes, lPos = append(lMinutes, int32(l.Minutes)), append(lPos, int32(i))
			for k, st := range l.Steps {
				sLesson, sKey, sType = append(sLesson, l.Slug), append(sKey, st.Key), append(sType, st.Type)
				sTitle, sData, sPos = append(sTitle, st.Title), append(sData, string(st.Data)), append(sPos, int32(k))
			}
		}
	}
	b := &pgx.Batch{}
	b.Queue(`INSERT INTO modules (course_id, slug, title, position)
		SELECT $1, t.slug, t.title, t.ord - 1 FROM unnest($2::text[], $3::text[]) WITH ORDINALITY AS t(slug, title, ord)
		ON CONFLICT (course_id, slug) DO UPDATE SET title = EXCLUDED.title, position = EXCLUDED.position`,
		courseID, moduleSlugs, moduleTitles)
	b.Queue(`INSERT INTO lessons (course_id, module_id, slug, title, summary, minutes, position)
		SELECT $1, m.id, t.slug, t.title, t.summary, t.minutes, t.pos
		FROM unnest($2::text[], $3::text[], $4::text[], $5::text[], $6::int[], $7::int[]) AS t(slug, module, title, summary, minutes, pos)
		JOIN modules m ON m.course_id = $1 AND m.slug = t.module
		ON CONFLICT (course_id, slug) DO UPDATE SET module_id = EXCLUDED.module_id, title = EXCLUDED.title,
			summary = EXCLUDED.summary, minutes = EXCLUDED.minutes, position = EXCLUDED.position`,
		courseID, lSlug, lModule, lTitle, lSummary, lMinutes, lPos)
	// Уроки удаляются до модулей: перенесённый урок уже привязан к новому модулю.
	b.Queue(`DELETE FROM lessons WHERE course_id = $1 AND slug <> ALL(COALESCE($2::text[], '{}'))`, courseID, lSlug)
	b.Queue(`DELETE FROM modules WHERE course_id = $1 AND slug <> ALL($2)`, courseID, moduleSlugs)
	b.Queue(`DELETE FROM steps s USING lessons l WHERE l.id = s.lesson_id AND l.course_id = $1
		AND NOT EXISTS (SELECT 1 FROM unnest($2::text[], $3::text[]) AS t(lesson, key) WHERE t.lesson = l.slug AND t.key = s.key)`,
		courseID, sLesson, sKey)
	b.Queue(`INSERT INTO steps (lesson_id, key, type, title, data, position)
		SELECT l.id, t.key, t.type, t.title, t.data::jsonb, t.pos
		FROM unnest($2::text[], $3::text[], $4::text[], $5::text[], $6::text[], $7::int[]) AS t(lesson, key, type, title, data, pos)
		JOIN lessons l ON l.course_id = $1 AND l.slug = t.lesson
		ON CONFLICT (lesson_id, key) DO UPDATE SET type = EXCLUDED.type, title = EXCLUDED.title,
			data = EXCLUDED.data, position = EXCLUDED.position
		WHERE (steps.type, steps.title, steps.data, steps.position)
			IS DISTINCT FROM (EXCLUDED.type, EXCLUDED.title, EXCLUDED.data, EXCLUDED.position)`,
		courseID, sLesson, sKey, sType, sTitle, sData, sPos)
	return tx.SendBatch(ctx, b).Close()
}

// SyncDir загружает каталог контента. Ошибка в одном курсе не мешает остальным.
func (s *Store) SyncDir(ctx context.Context, dir string) error {
	courses, errs := content.LoadDir(dir)
	for _, err := range errs {
		slog.Error("курс пропущен", "err", err)
	}
	// Неизменённые курсы отсеиваются одним чтением, без блокировок и записи.
	known, err := s.contentHashes(ctx)
	if err != nil {
		return fmt.Errorf("чтение хешей: %w", err)
	}
	for _, c := range courses {
		if hash, err := c.Hash(); err == nil && known[c.Slug] == hash {
			slog.Info("курс из файлов", "course", c.Slug, "result", "unchanged")
			continue
		}
		result, err := s.SyncCourse(ctx, c)
		if err != nil {
			slog.Error("курс не загружен", "course", c.Slug, "err", err)
			errs = append(errs, err)
			continue
		}
		slog.Info("курс из файлов", "course", c.Slug, "result", result)
	}
	return errors.Join(errs...)
}

func (s *Store) contentHashes(ctx context.Context) (map[string]string, error) {
	rows, err := s.pool.Query(ctx, `SELECT content_slug, content_hash FROM courses
		WHERE content_slug IS NOT NULL AND content_hash IS NOT NULL AND NOT edited`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := map[string]string{}
	for rows.Next() {
		var slug, hash string
		if err := rows.Scan(&slug, &hash); err != nil {
			return nil, err
		}
		out[slug] = hash
	}
	return out, rows.Err()
}
