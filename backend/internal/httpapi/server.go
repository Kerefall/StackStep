// Package httpapi — HTTP API, сессии и раздача фронтенда.
package httpapi

import (
	"context"
	"crypto/rand"
	"encoding/base64"
	"errors"
	"log/slog"
	"net/http"
	"time"

	"golang.org/x/crypto/bcrypt"

	"github.com/Kerefall/StackStep/backend/internal/assistant"
	"github.com/Kerefall/StackStep/backend/internal/content"
	"github.com/Kerefall/StackStep/backend/internal/store"
)

type Options struct {
	Production bool
	Serverless bool // Vercel: адрес клиента берётся из заголовка платформы
	StaticDir  string
	BcryptCost int               // 0 — значение по умолчанию (12)
	Assistant  *assistant.Client // nil — помощник выключен
}

type Server struct {
	store      *store.Store
	production bool
	serverless bool
	static     *staticFiles
	bcryptCost int
	dummyHash  []byte
	bcryptSem  chan struct{}
	limits     limits
	assistant  *assistant.Client
}

func New(st *store.Store, o Options) (*Server, error) {
	if o.BcryptCost == 0 {
		o.BcryptCost = BcryptCost
	}
	// С этим хешем сравнивается пароль несуществующего пользователя, чтобы время ответа не отличалось.
	dummy, err := bcrypt.GenerateFromPassword([]byte(rand.Text()), o.BcryptCost)
	if err != nil {
		return nil, err
	}
	return &Server{
		store:      st,
		production: o.Production,
		serverless: o.Serverless,
		static:     newStatic(o.StaticDir),
		bcryptCost: o.BcryptCost,
		dummyHash:  dummy,
		bcryptSem:  make(chan struct{}, 2),
		limits:     newLimits(),
		assistant:  o.Assistant,
	}, nil
}

func (s *Server) Handler() http.Handler {
	api := http.NewServeMux()
	handle := func(pattern string, h handlerFunc) { api.Handle(pattern, s.wrap(h)) }
	admin := func(pattern string, h handlerFunc) { api.Handle(pattern, s.wrap(s.requireAdmin(h))) }

	handle("GET /api/health", s.health)
	handle("GET /api/me", s.me)
	handle("DELETE /api/me", s.deleteAccount)
	handle("GET /api/me/export", s.exportData)
	handle("POST /api/auth/register", s.register)
	handle("POST /api/auth/login", s.login)
	handle("POST /api/auth/logout", s.logout)
	handle("POST /api/auth/reset", s.resetPassword)
	handle("GET /api/courses", s.listCourses)
	handle("GET /api/courses/{course}", s.getCourse)
	handle("GET /api/courses/{course}/lessons/{lesson}", s.getLesson)
	handle("GET /api/progress", s.listProgress)
	handle("PUT /api/progress/{course}/{lesson}/{step}", s.saveProgress)
	handle("POST /api/progress/merge", s.mergeProgress)
	handle("GET /api/assistant", s.assistantInfo)
	handle("POST /api/assistant", s.askAssistant)
	handle("POST /api/client-errors", s.clientError)

	admin("GET /api/admin/stats", s.adminStats)
	admin("GET /api/admin/users", s.adminUsers)
	admin("POST /api/admin/users/{id}/reset-link", s.adminResetLink)
	admin("GET /api/admin/courses", s.adminCourses)
	admin("POST /api/admin/courses", s.adminCreateCourse)
	admin("PUT /api/admin/courses/order", s.adminOrderCourses)
	admin("GET /api/admin/courses/{id}", s.adminCourse)
	admin("PATCH /api/admin/courses/{id}", s.adminUpdateCourse)
	admin("DELETE /api/admin/courses/{id}", s.adminDelete(s.store.DeleteCourse))
	admin("POST /api/admin/courses/{id}/modules", s.adminCreateModule)
	admin("PUT /api/admin/courses/{id}/modules/order", s.adminOrder(s.store.OrderModules))
	admin("PATCH /api/admin/modules/{id}", s.adminUpdateModule)
	admin("DELETE /api/admin/modules/{id}", s.adminDelete(s.store.DeleteModule))
	admin("POST /api/admin/modules/{id}/lessons", s.adminCreateLesson)
	admin("PUT /api/admin/modules/{id}/lessons/order", s.adminOrder(s.store.OrderLessons))
	admin("GET /api/admin/lessons/{id}", s.adminLesson)
	admin("PATCH /api/admin/lessons/{id}", s.adminUpdateLesson)
	admin("DELETE /api/admin/lessons/{id}", s.adminDelete(s.store.DeleteLesson))
	admin("PUT /api/admin/lessons/{id}/steps", s.adminReplaceSteps)
	handle("/api/", func(http.ResponseWriter, *http.Request) error { return errNotFound })

	root := http.NewServeMux()
	root.Handle("/api/", s.checkOrigin(api))
	root.Handle("/", s.static)
	return s.recoverAndLog(s.securityHeaders(root))
}

type apiError struct {
	status  int
	code    string
	message string
}

func (e *apiError) Error() string { return e.code }

var (
	errNotFound     = &apiError{http.StatusNotFound, "not_found", "Не найдено"}
	errUnauthorized = &apiError{http.StatusUnauthorized, "unauthorized", "Нужно войти"}
	errForbidden    = &apiError{http.StatusForbidden, "forbidden", "Недостаточно прав"}
)

func invalid(message string) error { return &apiError{http.StatusBadRequest, "validation", message} }

type handlerFunc func(w http.ResponseWriter, r *http.Request) error

func (s *Server) wrap(h handlerFunc) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		ctx, cancel := context.WithTimeout(r.Context(), 60*time.Second)
		defer cancel()
		r = r.WithContext(ctx)
		if err := h(w, r); err != nil {
			s.writeError(w, r, err)
		}
	})
}

func (s *Server) writeError(w http.ResponseWriter, r *http.Request, err error) {
	var ae *apiError
	var ce content.Error
	switch {
	case errors.As(err, &ae):
	case errors.As(err, &ce):
		ae = &apiError{http.StatusBadRequest, "validation", string(ce)}
	case errors.Is(err, store.ErrNotFound):
		ae = errNotFound
	case errors.Is(err, store.ErrConflict):
		ae = &apiError{http.StatusConflict, "slug_taken", "Такой slug уже занят"}
	default:
		slog.Error("ошибка запроса", "method", r.Method, "path", r.URL.Path, "err", err)
		ae = &apiError{http.StatusInternalServerError, "internal", "Ошибка сервера, попробуйте позже"}
	}
	writeJSON(w, r, ae.status, map[string]any{"error": map[string]string{"code": ae.code, "message": ae.message}})
}

func (s *Server) health(w http.ResponseWriter, r *http.Request) error {
	ctx, cancel := context.WithTimeout(r.Context(), 4*time.Second)
	defer cancel()
	if err := s.store.Ping(ctx); err != nil {
		slog.Warn("проверка БД не прошла", "err", err)
		return &apiError{http.StatusServiceUnavailable, "db_unavailable", "База данных недоступна"}
	}
	return ok(w, r, map[string]string{"status": "ok"})
}

func newToken() string {
	b := make([]byte, 32)
	rand.Read(b) // с Go 1.24 не возвращает ошибку
	return base64.RawURLEncoding.EncodeToString(b)
}
