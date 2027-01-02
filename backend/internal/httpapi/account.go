package httpapi

import (
	"errors"
	"net/http"
	"strconv"

	"github.com/Kerefall/StackStep/backend/internal/store"
)

// deleteAccount проверяет пароль с теми же лимитами, что и вход: чужая сессия не даёт подбирать его отдельно.
func (s *Server) deleteAccount(w http.ResponseWriter, r *http.Request) error {
	u, err := s.requireUser(r)
	if err != nil {
		return err
	}
	if err := s.limited(w, r, s.limits.loginIP, ipKey(s.clientIP(r))); err != nil {
		return err
	}
	var in struct{ Password string }
	if err := readJSON(w, r, smallBody, &in); err != nil {
		return err
	}
	if err := s.limited(w, r, s.limits.loginEmail, u.Email); err != nil {
		return err
	}
	hash, err := s.store.PasswordHash(r.Context(), u.ID)
	if errors.Is(err, store.ErrNotFound) {
		return errUnauthorized
	}
	if err != nil {
		return err
	}
	match, err := s.comparePassword(r.Context(), hash, in.Password)
	if err != nil {
		return err
	}
	if !match {
		return &apiError{http.StatusForbidden, "wrong_password", "Неверный пароль"}
	}
	switch err := s.store.DeleteUser(r.Context(), u.ID, hash); {
	case errors.Is(err, store.ErrLastAdmin):
		return &apiError{http.StatusConflict, "last_admin",
			"Это единственный администратор сайта, поэтому удалить аккаунт нельзя."}
	case errors.Is(err, store.ErrNotFound):
		return errUnauthorized
	case err != nil:
		return err
	}
	s.setCookie(w, "", -1)
	return noContent(w)
}

// exportData отдаёт всё, что пользователь может забрать с собой, файлом.
func (s *Server) exportData(w http.ResponseWriter, r *http.Request) error {
	u, err := s.requireUser(r)
	if err != nil {
		return err
	}
	if err := s.limited(w, r, s.limits.exportUser, strconv.FormatInt(u.ID, 10)); err != nil {
		return err
	}
	account, err := s.store.Account(r.Context(), u.ID)
	if err != nil {
		return err
	}
	items, err := s.store.ListProgress(r.Context(), u.ID)
	if err != nil {
		return err
	}
	w.Header().Set("Content-Disposition", `attachment; filename="stackstep-data.json"`)
	return ok(w, r, struct {
		store.Account
		Progress []store.Progress `json:"progress"`
	}{account, items})
}
