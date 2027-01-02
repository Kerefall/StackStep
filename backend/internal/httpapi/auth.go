package httpapi

import (
	"context"
	"errors"
	"net/http"
	"net/mail"
	"strings"
	"time"

	"golang.org/x/crypto/bcrypt"

	"github.com/Kerefall/StackStep/backend/internal/content"
	"github.com/Kerefall/StackStep/backend/internal/store"
)

const (
	BcryptCost = 12
	sessionTTL = 30 * 24 * time.Hour
	resetTTL   = 24 * time.Hour
	smallBody  = 16 << 10
)

func NormalizeEmail(s string) (string, error) {
	s = strings.ToLower(strings.TrimSpace(s))
	a, err := mail.ParseAddress(s)
	if err != nil || a.Address != s || len(s) > 254 || strings.ContainsAny(s, "\" ") {
		return "", content.Error("Неверный email")
	}
	return s, nil
}

func CheckPassword(p string) error {
	if len(p) < 8 || len(p) > 72 {
		return content.Error("Пароль должен занимать от 8 до 72 байт (кириллица — 2 байта на букву)")
	}
	return nil
}

// acquireBcrypt ограничивает число одновременных bcrypt: на бесплатном тарифе мало CPU.
func (s *Server) acquireBcrypt(ctx context.Context) (func(), error) {
	select {
	case s.bcryptSem <- struct{}{}:
		return func() { <-s.bcryptSem }, nil
	case <-ctx.Done():
		return nil, &apiError{http.StatusServiceUnavailable, "busy", "Сервер перегружен, попробуйте позже"}
	}
}

func (s *Server) hashPassword(ctx context.Context, password string) (string, error) {
	release, err := s.acquireBcrypt(ctx)
	if err != nil {
		return "", err
	}
	defer release()
	h, err := bcrypt.GenerateFromPassword([]byte(password), s.bcryptCost)
	return string(h), err
}

func (s *Server) comparePassword(ctx context.Context, hash, password string) (bool, error) {
	release, err := s.acquireBcrypt(ctx)
	if err != nil {
		return false, err
	}
	defer release()
	// Длинные пароли bcrypt обрезает, поэтому они заведомо неверны.
	return bcrypt.CompareHashAndPassword([]byte(hash), []byte(password)) == nil && len(password) <= 72, nil
}

func (s *Server) cookieName() string {
	if s.production {
		return "__Host-stackstep_session"
	}
	return "stackstep_session"
}

func (s *Server) setCookie(w http.ResponseWriter, value string, maxAge int) {
	http.SetCookie(w, &http.Cookie{
		Name: s.cookieName(), Value: value, Path: "/", MaxAge: maxAge,
		HttpOnly: true, Secure: s.production, SameSite: http.SameSiteLaxMode,
	})
}

func (s *Server) sessionToken(r *http.Request) string {
	c, err := r.Cookie(s.cookieName())
	if err != nil {
		return ""
	}
	return c.Value
}

// currentUser возвращает nil без ошибки, если запрос анонимный.
func (s *Server) currentUser(r *http.Request) (*store.User, error) {
	token := s.sessionToken(r)
	if token == "" {
		return nil, nil
	}
	u, err := s.store.UserBySession(r.Context(), token)
	if errors.Is(err, store.ErrNotFound) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return &u, nil
}

func (s *Server) requireUser(r *http.Request) (*store.User, error) {
	u, err := s.currentUser(r)
	if err == nil && u == nil {
		err = errUnauthorized
	}
	return u, err
}

func (s *Server) requireAdmin(h handlerFunc) handlerFunc {
	return func(w http.ResponseWriter, r *http.Request) error {
		u, err := s.requireUser(r)
		if err != nil {
			return err
		}
		if u.Role != "admin" {
			return errForbidden
		}
		return h(w, r)
	}
}

func (s *Server) me(w http.ResponseWriter, r *http.Request) error {
	u, err := s.currentUser(r)
	if err != nil {
		return err
	}
	return ok(w, r, map[string]any{"user": u})
}

func (s *Server) startSession(w http.ResponseWriter, r *http.Request, userID int64) error {
	token := newToken()
	if err := s.store.CreateSession(r.Context(), userID, token, s.sessionToken(r), sessionTTL); err != nil {
		return err
	}
	s.setCookie(w, token, int(sessionTTL.Seconds()))
	return nil
}

func (s *Server) register(w http.ResponseWriter, r *http.Request) error {
	if err := s.limited(w, r, s.limits.registerIP, ipKey(s.clientIP(r))); err != nil {
		return err
	}
	var in struct{ Email, Name, Password string }
	if err := readJSON(w, r, smallBody, &in); err != nil {
		return err
	}
	email, err := NormalizeEmail(in.Email)
	if err != nil {
		return err
	}
	name := strings.TrimSpace(in.Name)
	if n := len([]rune(name)); n < 1 || n > 80 {
		return invalid("Имя должно быть от 1 до 80 символов")
	}
	if err := CheckPassword(in.Password); err != nil {
		return err
	}
	if err := s.limited(w, r, s.limits.registerEmail, email); err != nil {
		return err
	}
	hash, err := s.hashPassword(r.Context(), in.Password)
	if err != nil {
		return err
	}
	u, err := s.store.CreateUser(r.Context(), email, name, hash)
	if errors.Is(err, store.ErrConflict) {
		return &apiError{http.StatusConflict, "email_taken", "Этот email уже зарегистрирован"}
	}
	if err != nil {
		return err
	}
	if err := s.startSession(w, r, u.ID); err != nil {
		return err
	}
	return created(w, r, map[string]any{"user": u})
}

func (s *Server) login(w http.ResponseWriter, r *http.Request) error {
	if err := s.limited(w, r, s.limits.loginIP, ipKey(s.clientIP(r))); err != nil {
		return err
	}
	var in struct{ Email, Password string }
	if err := readJSON(w, r, smallBody, &in); err != nil {
		return err
	}
	email := strings.ToLower(strings.TrimSpace(in.Email))
	if len(email) > 254 {
		return invalid("Неверный email")
	}
	if err := s.limited(w, r, s.limits.loginEmail, email); err != nil {
		return err
	}
	u, hash, err := s.store.UserByEmail(r.Context(), email)
	found := err == nil
	if err != nil && !errors.Is(err, store.ErrNotFound) {
		return err
	}
	// Длинные пароли bcrypt обрезает, поэтому они заведомо неверны.
	if !found || len(in.Password) > 72 {
		found, hash = false, string(s.dummyHash)
	}
	match, err := s.comparePassword(r.Context(), hash, in.Password)
	if err != nil {
		return err
	}
	if !match || !found {
		return &apiError{http.StatusUnauthorized, "invalid_credentials", "Неверный email или пароль"}
	}
	if err := s.startSession(w, r, u.ID); err != nil {
		return err
	}
	return ok(w, r, map[string]any{"user": u})
}

func (s *Server) logout(w http.ResponseWriter, r *http.Request) error {
	if token := s.sessionToken(r); token != "" {
		if err := s.store.DeleteSession(r.Context(), token); err != nil {
			return err
		}
	}
	s.setCookie(w, "", -1)
	return noContent(w)
}

func (s *Server) resetPassword(w http.ResponseWriter, r *http.Request) error {
	if err := s.limited(w, r, s.limits.resetIP, ipKey(s.clientIP(r))); err != nil {
		return err
	}
	var in struct{ Token, Password string }
	if err := readJSON(w, r, smallBody, &in); err != nil {
		return err
	}
	if err := CheckPassword(in.Password); err != nil {
		return err
	}
	errToken := &apiError{http.StatusBadRequest, "invalid_token", "Ссылка недействительна или устарела"}
	exists, err := s.store.ResetExists(r.Context(), in.Token)
	if err != nil {
		return err
	}
	if !exists {
		return errToken
	}
	hash, err := s.hashPassword(r.Context(), in.Password)
	if err != nil {
		return err
	}
	if err := s.store.UseReset(r.Context(), in.Token, hash); errors.Is(err, store.ErrNotFound) {
		return errToken
	} else if err != nil {
		return err
	}
	return noContent(w)
}
