package httpapi

import (
	"bytes"
	"encoding/json"
	"log/slog"
	"net/http"
	"regexp"
	"strings"
	"unicode/utf8"
)

const (
	clientErrorBody = 16 << 10
	maxErrMessage   = 500 // в символах; столько же обрезает фронтенд (src/api/report.ts)
	maxErrStack     = 2000
	maxErrPath      = 200
)

var (
	emailRe = regexp.MustCompile(`[^\s"'<>()/:]+(@|%40)[^\s"'<>()/:]+\.[\p{L}]{2,}`)
	// Строка запроса в адресах: в ней бывает токен сброса пароля. Номера строки и столбца сохраняются.
	queryRe = regexp.MustCompile(`[?#][^\s:)'"]*`)
)

func scrub(s string) string {
	return emailRe.ReplaceAllString(queryRe.ReplaceAllString(s, ""), "[email]")
}

// clientError принимает ошибку из браузера и только пишет её в журнал.
func (s *Server) clientError(w http.ResponseWriter, r *http.Request) error {
	if err := s.limited(w, r, s.limits.errorIP, ipKey(s.clientIP(r))); err != nil {
		return err
	}
	// Лишние поля отклоняются, чтобы в журнал не попали ни код ученика, ни что-то ещё.
	var raw json.RawMessage
	if err := readJSON(w, r, clientErrorBody, &raw); err != nil {
		return err
	}
	var in struct{ Message, Stack, Path string }
	dec := json.NewDecoder(bytes.NewReader(raw))
	dec.DisallowUnknownFields()
	if dec.Decode(&in) != nil {
		return &apiError{http.StatusBadRequest, "bad_json", "Неверный формат JSON"}
	}
	path, _, _ := strings.Cut(in.Path, "?")
	path, _, _ = strings.Cut(path, "#")
	if strings.TrimSpace(in.Message) == "" || !strings.HasPrefix(path, "/") || len(path) > maxErrPath ||
		utf8.RuneCountInString(in.Message) > maxErrMessage || utf8.RuneCountInString(in.Stack) > maxErrStack {
		return invalid("Неверное сообщение об ошибке")
	}
	if err := s.limited(w, r, s.limits.errorSite, ""); err != nil {
		return err
	}
	slog.Warn("ошибка в браузере", "message", scrub(in.Message), "stack", scrub(in.Stack), "path", scrub(path))
	return noContent(w)
}
