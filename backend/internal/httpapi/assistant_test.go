package httpapi

import (
	"context"
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync/atomic"
	"testing"

	"github.com/Kerefall/StackStep/backend/internal/assistant"
)

type model struct {
	calls  atomic.Int32
	status atomic.Int32
	last   atomic.Value
}

// withAssistant включает помощника с подставным провайдером.
func withAssistant(t *testing.T) (*env, *model) {
	m := &model{}
	upstream := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		body, _ := io.ReadAll(r.Body)
		m.last.Store(string(body))
		m.calls.Add(1)
		if s := m.status.Load(); s != 0 {
			w.WriteHeader(int(s))
			return
		}
		json.NewEncoder(w).Encode(obj{"choices": []any{obj{"message": obj{"content": strings.Repeat("я", 5000)}}}})
	}))
	t.Cleanup(upstream.Close)
	e := newEnv(t)
	e.seed()
	e.api.assistant = assistant.New(assistant.Options{GroqKey: "secret", GroqURL: upstream.URL})
	return e, m
}

func question() obj {
	return obj{"course": "sample", "lesson": "two", "step": "task", "mode": "hint"}
}

func with(k string, v any) obj {
	q := question()
	q[k] = v
	return q
}

func TestAssistantDisabled(t *testing.T) {
	e := newEnv(t)
	e.seed()
	c := e.client()
	eq(t, c.do("GET", "/api/assistant", nil, 200), obj{"enabled": false, "provider": ""})
	eq(t, at(c.do("POST", "/api/assistant", question(), 404), "error", "code"), "not_found")
}

func TestAssistant(t *testing.T) {
	e, m := withAssistant(t)
	c := e.client()
	eq(t, c.do("GET", "/api/assistant", nil, 200), obj{"enabled": true, "provider": "Groq"})
	got := c.do("POST", "/api/assistant", question(), 200)
	eq(t, got["answer"], strings.Repeat("я", maxHistoryRunes))

	turn := obj{"role": "user", "text": "x"}
	nine := []any{turn, turn, turn, turn, turn, turn, turn, turn, turn}
	for _, bad := range []obj{
		with("mode", "solve"), with("mode", "ask"), with("question", strings.Repeat("я", 1001)),
		with("code", strings.Repeat("a", 16<<10+1)), with("result", strings.Repeat("a", 4<<10+1)),
		with("history", nine), with("history", []any{obj{"role": "system", "text": "x"}}),
		with("history", []any{obj{"role": "user", "text": strings.Repeat("я", 4001)}}),
		with("code", "a\x00"),
	} {
		c.do("POST", "/api/assistant", bad, 400)
	}
	c.do("POST", "/api/assistant", with("code", strings.Repeat("a", 70<<10)), 413)
	for _, missing := range []obj{with("course", "none"), with("lesson", "none"), with("step", "none"), with("step", "../x")} {
		c.do("POST", "/api/assistant", missing, 404)
	}
	if _, err := e.db.Exec(context.Background(), `UPDATE courses SET published = false WHERE slug = 'sample'`); err != nil {
		t.Fatal(err)
	}
	c.do("POST", "/api/assistant", question(), 404)
	eq(t, m.calls.Load(), 1)
	if _, err := e.db.Exec(context.Background(), `UPDATE courses SET published = true WHERE slug = 'sample'`); err != nil {
		t.Fatal(err)
	}
	// Урок берётся из БД: присланные клиентом тексты на материал не влияют.
	c.do("POST", "/api/assistant", with("title", "ПОДМЕНА"), 200)
	if strings.Contains(m.last.Load().(string), "ПОДМЕНА") {
		t.Fatal("в запрос попали данные клиента")
	}
	m.status.Store(500)
	eq(t, at(c.do("POST", "/api/assistant", question(), 503), "error", "code"), "assistant_busy")
}

func TestAssistantLimits(t *testing.T) {
	e, m := withAssistant(t)
	guestMax, userMax := newLimits().askGuest[0].max, newLimits().askUser[0].max
	// Общего лимита хватает ровно на принятые вопросы гостя и пользователя.
	e.api.limits.askSite.max = guestMax + userMax
	guest, user := e.client(), e.register("u@test.ru")
	ask := func(c *client, n, want int) {
		t.Helper()
		for range n {
			c.do("POST", "/api/assistant", question(), want)
		}
	}
	ask(guest, guestMax, 200)
	got := guest.do("POST", "/api/assistant", question(), 429)
	eq(t, at(got, "error", "message"), "Вы задали много вопросов. Помощник ответит позже, а подсказки и решение доступны в уроке.")
	ask(guest, 5, 429)
	// Вход в аккаунт даёт свой счётчик.
	ask(user, userMax, 200)
	ask(user, 3, 429)
	eq(t, at(e.register("v@test.ru").do("POST", "/api/assistant", question(), 503), "error", "code"), "assistant_busy")
	eq(t, m.calls.Load(), guestMax+userMax)
}

func TestAssistantDailyLimit(t *testing.T) {
	e, _ := withAssistant(t)
	c := e.client()
	short, day := newLimits().askGuest[0].max, newLimits().askGuest[1].max
	for i := range day {
		// Закончилось короткое окно, суточное продолжается.
		if i > 0 && i%short == 0 {
			if _, err := e.db.Exec(context.Background(), `UPDATE rate_limits SET reset_at = now() WHERE reset_at < now() + interval '1 hour'`); err != nil {
				t.Fatal(err)
			}
		}
		c.do("POST", "/api/assistant", question(), 200)
	}
	if _, err := e.db.Exec(context.Background(), `UPDATE rate_limits SET reset_at = now() WHERE reset_at < now() + interval '1 hour'`); err != nil {
		t.Fatal(err)
	}
	c.do("POST", "/api/assistant", question(), 429)
}
