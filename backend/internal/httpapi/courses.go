package httpapi

import (
	"net/http"

	"github.com/Kerefall/StackStep/backend/internal/content"
	"github.com/Kerefall/StackStep/backend/internal/store"
)

// Лимиты слияния записаны в docs/SPEC.md: больший объём клиент делит на несколько запросов.
const (
	maxCode       = 64 << 10
	maxMergeItems = 6000
	mergeBody     = 16 << 20
	codeBody      = 512 << 10 // запас на экранирование в JSON
)

var errCodeSize = invalid("Код больше 64 КБ")

// slugs достаёт slug из пути; невалидный slug не может существовать.
func slugs(r *http.Request, names ...string) ([]string, error) {
	out := make([]string, len(names))
	for i, n := range names {
		out[i] = r.PathValue(n)
		if !content.ValidSlug(out[i]) {
			return nil, errNotFound
		}
	}
	return out, nil
}

func (s *Server) listCourses(w http.ResponseWriter, r *http.Request) error {
	courses, err := s.store.ListCourses(r.Context())
	if err != nil {
		return err
	}
	return okCached(w, r, map[string]any{"courses": courses})
}

func (s *Server) getCourse(w http.ResponseWriter, r *http.Request) error {
	p, err := slugs(r, "course")
	if err != nil {
		return err
	}
	c, err := s.store.CourseOutline(r.Context(), p[0])
	if err != nil {
		return err
	}
	return okCached(w, r, map[string]any{"course": c})
}

func (s *Server) getLesson(w http.ResponseWriter, r *http.Request) error {
	p, err := slugs(r, "course", "lesson")
	if err != nil {
		return err
	}
	l, err := s.store.Lesson(r.Context(), p[0], p[1])
	if err != nil {
		return err
	}
	return okCached(w, r, l)
}

func (s *Server) listProgress(w http.ResponseWriter, r *http.Request) error {
	u, err := s.requireUser(r)
	if err != nil {
		return err
	}
	items, err := s.store.ListProgress(r.Context(), u.ID)
	if err != nil {
		return err
	}
	return ok(w, r, map[string]any{"items": items})
}

func (s *Server) saveProgress(w http.ResponseWriter, r *http.Request) error {
	u, err := s.requireUser(r)
	if err != nil {
		return err
	}
	p, err := slugs(r, "course", "lesson", "step")
	if err != nil {
		return err
	}
	var in struct {
		Completed bool
		Code      *string
	}
	if err := readJSON(w, r, codeBody, &in); err != nil {
		return err
	}
	if in.Code != nil && len(*in.Code) > maxCode {
		return errCodeSize
	}
	item, err := s.store.SaveProgress(r.Context(), u.ID, p[0], p[1], p[2], in.Completed, in.Code)
	if err != nil {
		return err
	}
	return ok(w, r, map[string]any{"item": item})
}

func (s *Server) mergeProgress(w http.ResponseWriter, r *http.Request) error {
	u, err := s.requireUser(r)
	if err != nil {
		return err
	}
	if err := s.limited(w, r, s.limits.mergeUser, u.Email); err != nil {
		return err
	}
	var in struct{ Items []store.Progress }
	if err := readJSON(w, r, mergeBody, &in); err != nil {
		return err
	}
	if len(in.Items) > maxMergeItems {
		return invalid("Не больше 6000 элементов за раз")
	}
	for _, it := range in.Items {
		if it.Code != nil && len(*it.Code) > maxCode {
			return errCodeSize
		}
	}
	items, err := s.store.MergeProgress(r.Context(), u.ID, in.Items)
	if err != nil {
		return err
	}
	return ok(w, r, map[string]any{"items": items})
}
