package httpapi

import (
	"net/http"
	"slices"
	"strconv"
	"strings"
	"unicode/utf8"

	"github.com/Kerefall/StackStep/backend/internal/assistant"
	"github.com/Kerefall/StackStep/backend/internal/content"
)

const (
	assistantBody   = 64 << 10
	maxQuestion     = 1000 // в символах
	maxAskCode      = 16 << 10
	maxAskResult    = 4 << 10
	maxHistory      = 8
	maxHistoryRunes = 4000
)

var errAssistantBusy = &apiError{http.StatusServiceUnavailable, "assistant_busy",
	"Помощник сейчас занят. Попробуйте через несколько минут."}

func (s *Server) assistantInfo(w http.ResponseWriter, r *http.Request) error {
	return ok(w, r, map[string]any{"enabled": s.assistant != nil, "provider": s.assistant.Provider()})
}

type askInput struct {
	Course, Lesson, Step, Mode string
	Question, Code, Result     string
	History                    []assistant.Turn
}

func (in *askInput) validate() error {
	for _, slug := range []string{in.Course, in.Lesson, in.Step} {
		if !content.ValidSlug(slug) {
			return errNotFound
		}
	}
	switch {
	case !assistant.ValidMode(in.Mode):
		return invalid("Неизвестный режим помощника")
	case in.Mode == assistant.ModeAsk && strings.TrimSpace(in.Question) == "":
		return invalid("Напишите вопрос")
	case utf8.RuneCountInString(in.Question) > maxQuestion:
		return invalid("Вопрос длиннее 1000 символов")
	case len(in.Code) > maxAskCode:
		return invalid("Код для помощника больше 16 КБ")
	case len(in.Result) > maxAskResult:
		return invalid("Результат проверки больше 4 КБ")
	case len(in.History) > maxHistory:
		return invalid("Слишком длинная история разговора")
	}
	for _, t := range in.History {
		if t.Role != "user" && t.Role != "assistant" || strings.TrimSpace(t.Text) == "" ||
			utf8.RuneCountInString(t.Text) > maxHistoryRunes {
			return invalid("Неверная история разговора")
		}
	}
	return nil
}

func (s *Server) askAssistant(w http.ResponseWriter, r *http.Request) error {
	if s.assistant == nil {
		return errNotFound
	}
	var in askInput
	if err := readJSON(w, r, assistantBody, &in); err != nil {
		return err
	}
	if err := in.validate(); err != nil {
		return err
	}
	// Урок берётся только из БД, черновики Lesson не отдаёт.
	l, err := s.store.Lesson(r.Context(), in.Course, in.Lesson)
	if err != nil {
		return err
	}
	step := slices.IndexFunc(l.Lesson.Steps, func(st content.Step) bool { return st.Key == in.Step })
	if step < 0 {
		return errNotFound
	}
	messages, err := assistant.Prompt(assistant.Question{
		CourseTitle: l.Course.Title, LessonTitle: l.Lesson.Title, Steps: l.Lesson.Steps, Step: step,
		Mode: in.Mode, Text: in.Question, Code: in.Code, Result: in.Result, History: in.History,
	})
	if err != nil {
		return err
	}
	if err := s.limitAssistant(w, r); err != nil {
		return err
	}
	answer, err := s.assistant.Ask(r.Context(), messages)
	if err != nil {
		return errAssistantBusy
	}
	return ok(w, r, map[string]string{"answer": assistant.Cut(answer, maxHistoryRunes)})
}

// limitAssistant проверяет личные лимиты раньше общего: отклонённый вопрос не тратит квоту сайта.
func (s *Server) limitAssistant(w http.ResponseWriter, r *http.Request) error {
	u, err := s.currentUser(r)
	if err != nil {
		return err
	}
	personal, key := s.limits.askGuest, ""
	if u != nil {
		personal, key = s.limits.askUser, strconv.FormatInt(u.ID, 10)
	} else {
		key = ipKey(s.clientIP(r))
	}
	for _, l := range personal {
		wait, err := s.hit(r, l, key)
		if err != nil {
			return err
		}
		if wait > 0 {
			setRetryAfter(w, wait)
			return &apiError{http.StatusTooManyRequests, "rate_limited",
				"Вы задали много вопросов. Помощник ответит позже, а подсказки и решение доступны в уроке."}
		}
	}
	wait, err := s.hit(r, s.limits.askSite, "")
	if err != nil {
		return err
	}
	if wait > 0 {
		return errAssistantBusy
	}
	return nil
}
