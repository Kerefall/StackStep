package httpapi

import (
	"context"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/Kerefall/StackStep/backend/internal/content"
	"github.com/Kerefall/StackStep/backend/internal/store"
)

const (
	adminBody = 128 << 10
	stepsBody = 8 << 20
)

func pathID(r *http.Request) (int64, error) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil || id <= 0 {
		return 0, errNotFound
	}
	return id, nil
}

// readWithID разбирает {id} из пути и тело запроса.
func readWithID(w http.ResponseWriter, r *http.Request, limit int64, v any) (int64, error) {
	id, err := pathID(r)
	if err != nil {
		return 0, err
	}
	return id, readJSON(w, r, limit, v)
}

func (s *Server) adminStats(w http.ResponseWriter, r *http.Request) error {
	st, err := s.store.Stats(r.Context())
	if err != nil {
		return err
	}
	return ok(w, r, st)
}

func (s *Server) adminUsers(w http.ResponseWriter, r *http.Request) error {
	q := r.URL.Query()
	num := func(name string, def, max int) (int, error) {
		v := q.Get(name)
		if v == "" {
			return def, nil
		}
		n, err := strconv.Atoi(v)
		if err != nil || n < 0 {
			return 0, invalid("Неверный параметр " + name)
		}
		return min(n, max), nil
	}
	limit, err := num("limit", 50, 200)
	if err != nil {
		return err
	}
	offset, err := num("offset", 0, 1<<31-1)
	if err != nil {
		return err
	}
	search := strings.TrimSpace(strings.ReplaceAll(strings.ToValidUTF8(q.Get("q"), ""), "\x00", ""))
	if len(search) > 254 {
		return invalid("Слишком длинный запрос")
	}
	users, total, err := s.store.ListUsers(r.Context(), search, limit, offset)
	if err != nil {
		return err
	}
	return ok(w, r, map[string]any{"users": users, "total": total})
}

func (s *Server) adminResetLink(w http.ResponseWriter, r *http.Request) error {
	id, err := pathID(r)
	if err != nil {
		return err
	}
	token, expires := newToken(), time.Now().Add(resetTTL).UTC().Truncate(time.Second)
	if err := s.store.CreateReset(r.Context(), id, token, expires); err != nil {
		return err
	}
	return created(w, r, map[string]any{"path": "/reset?token=" + token, "expiresAt": expires})
}

func (s *Server) adminCourses(w http.ResponseWriter, r *http.Request) error {
	courses, err := s.store.AdminCourses(r.Context())
	if err != nil {
		return err
	}
	return ok(w, r, map[string]any{"courses": courses})
}

func (s *Server) adminCourse(w http.ResponseWriter, r *http.Request) error {
	id, err := pathID(r)
	if err != nil {
		return err
	}
	c, err := s.store.AdminCourse(r.Context(), id)
	if err != nil {
		return err
	}
	return ok(w, r, map[string]any{"course": c})
}

func (s *Server) adminCreateCourse(w http.ResponseWriter, r *http.Request) error {
	var in struct{ Slug, Title, Description, Language, Level string }
	if err := readJSON(w, r, adminBody, &in); err != nil {
		return err
	}
	if err := content.CheckCourseMeta(in.Slug, in.Title, in.Description, in.Language, in.Level); err != nil {
		return err
	}
	c, err := s.store.CreateCourse(r.Context(), in.Slug, in.Title, in.Description, in.Language, in.Level)
	if err != nil {
		return err
	}
	return created(w, r, map[string]any{"course": c})
}

func (s *Server) adminUpdateCourse(w http.ResponseWriter, r *http.Request) error {
	var in store.CoursePatch
	id, err := readWithID(w, r, adminBody, &in)
	if err != nil {
		return err
	}
	c, err := s.store.UpdateCourse(r.Context(), id, in)
	if err != nil {
		return err
	}
	return ok(w, r, map[string]any{"course": c})
}

func (s *Server) adminDelete(del func(context.Context, int64) error) handlerFunc {
	return func(w http.ResponseWriter, r *http.Request) error {
		id, err := pathID(r)
		if err != nil {
			return err
		}
		if err := del(r.Context(), id); err != nil {
			return err
		}
		return noContent(w)
	}
}

type orderInput struct{ IDs []int64 }

func (s *Server) adminOrderCourses(w http.ResponseWriter, r *http.Request) error {
	var in orderInput
	if err := readJSON(w, r, adminBody, &in); err != nil {
		return err
	}
	if err := s.store.OrderCourses(r.Context(), in.IDs); err != nil {
		return err
	}
	return noContent(w)
}

func (s *Server) adminOrder(order func(context.Context, int64, []int64) error) handlerFunc {
	return func(w http.ResponseWriter, r *http.Request) error {
		var in orderInput
		id, err := readWithID(w, r, adminBody, &in)
		if err != nil {
			return err
		}
		if err := order(r.Context(), id, in.IDs); err != nil {
			return err
		}
		return noContent(w)
	}
}

func (s *Server) adminCreateModule(w http.ResponseWriter, r *http.Request) error {
	var in struct{ Slug, Title string }
	id, err := readWithID(w, r, adminBody, &in)
	if err != nil {
		return err
	}
	if err := content.CheckModuleMeta(in.Slug, in.Title); err != nil {
		return err
	}
	m, err := s.store.CreateModule(r.Context(), id, in.Slug, in.Title)
	if err != nil {
		return err
	}
	return created(w, r, map[string]any{"module": m})
}

func (s *Server) adminUpdateModule(w http.ResponseWriter, r *http.Request) error {
	var in store.ModulePatch
	id, err := readWithID(w, r, adminBody, &in)
	if err != nil {
		return err
	}
	m, err := s.store.UpdateModule(r.Context(), id, in)
	if err != nil {
		return err
	}
	return ok(w, r, map[string]any{"module": m})
}

func (s *Server) adminCreateLesson(w http.ResponseWriter, r *http.Request) error {
	var in struct {
		Slug, Title, Summary string
		Minutes              int
	}
	id, err := readWithID(w, r, adminBody, &in)
	if err != nil {
		return err
	}
	if err := content.CheckLessonMeta(in.Slug, in.Title, in.Summary, in.Minutes); err != nil {
		return err
	}
	l, err := s.store.CreateLesson(r.Context(), id, in.Slug, in.Title, in.Summary, in.Minutes)
	if err != nil {
		return err
	}
	return created(w, r, map[string]any{"lesson": l})
}

func (s *Server) adminLesson(w http.ResponseWriter, r *http.Request) error {
	id, err := pathID(r)
	if err != nil {
		return err
	}
	l, err := s.store.AdminLesson(r.Context(), id)
	if err != nil {
		return err
	}
	return ok(w, r, map[string]any{"lesson": l})
}

func (s *Server) adminUpdateLesson(w http.ResponseWriter, r *http.Request) error {
	var in store.LessonPatch
	id, err := readWithID(w, r, adminBody, &in)
	if err != nil {
		return err
	}
	l, err := s.store.UpdateLesson(r.Context(), id, in)
	if err != nil {
		return err
	}
	return ok(w, r, map[string]any{"lesson": l})
}

func (s *Server) adminReplaceSteps(w http.ResponseWriter, r *http.Request) error {
	var in struct{ Steps []content.Step }
	id, err := readWithID(w, r, stepsBody, &in)
	if err != nil {
		return err
	}
	if in.Steps == nil {
		return invalid("Нет поля steps")
	}
	l, err := s.store.ReplaceSteps(r.Context(), id, in.Steps)
	if err != nil {
		return err
	}
	return ok(w, r, map[string]any{"lesson": l})
}
