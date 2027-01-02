package assistant

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"slices"
	"strings"
	"sync"
	"testing"
	"time"
	"unicode/utf8"

	"github.com/Kerefall/StackStep/backend/internal/content"
)

// fake отвечает за провайдера и запоминает, какие модели спрашивали.
type fake struct {
	*httptest.Server
	mu    sync.Mutex
	asked []string
}

func newFake(t *testing.T, reply func(w http.ResponseWriter, model string)) *fake {
	f := &fake{}
	f.Server = httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		var in struct {
			Model     string
			Reasoning string `json:"reasoning_effort"`
			MaxTokens int    `json:"max_tokens"`
		}
		body, _ := io.ReadAll(r.Body)
		json.Unmarshal(body, &in)
		if r.URL.Path != "/chat/completions" || !strings.HasPrefix(r.Header.Get("Authorization"), "Bearer secret-") ||
			in.Reasoning != "low" || in.MaxTokens != 2000 {
			t.Errorf("неверный запрос %s %s", r.URL.Path, body)
		}
		f.mu.Lock()
		f.asked = append(f.asked, in.Model)
		f.mu.Unlock()
		reply(w, in.Model)
	}))
	t.Cleanup(f.Close)
	return f
}

func (f *fake) take() []string {
	f.mu.Lock()
	defer f.mu.Unlock()
	out := f.asked
	f.asked = nil
	return out
}

func answer(w http.ResponseWriter, text string) {
	json.NewEncoder(w).Encode(map[string]any{"choices": []any{map[string]any{"message": map[string]string{"content": text}}}})
}

func both(gemini, groq *fake) *Client {
	return New(Options{GeminiKey: " secret-g ", GroqKey: "secret-q", GeminiURL: gemini.URL, GroqURL: groq.URL})
}

var ask = []Message{{"user", "QUESTION-TEXT"}}

var (
	geminiModels = []string{"gemini-helium", "gemini-3.8-flash", "gemini-3.5-flash-lite"}
	groqModels   = []string{"openai/gpt-oss-120b", "openai/gpt-oss-20b"}
)

func TestDisabledAndNames(t *testing.T) {
	if c := New(Options{GeminiKey: "  "}); c != nil || c.Provider() != "" {
		t.Fatal("помощник без ключей должен быть выключен")
	}
	for want, o := range map[string]Options{
		"Google Gemini": {GeminiKey: "a"}, "Groq": {GroqKey: "b"},
		"Google Gemini или Groq": {GeminiKey: "a", GroqKey: "b"},
	} {
		if got := New(o).Provider(); got != want {
			t.Errorf("%q, ожидалось %q", got, want)
		}
	}
}

func TestFallbackOrderAndCooldown(t *testing.T) {
	var logs bytes.Buffer
	old := slog.Default()
	slog.SetDefault(slog.New(slog.NewTextHandler(&logs, nil)))
	defer slog.SetDefault(old)

	gemini := newFake(t, func(w http.ResponseWriter, model string) {
		switch model {
		case "gemini-helium":
			w.Header().Set("Retry-After", "7200")
			w.WriteHeader(429)
		case "gemini-3.8-flash":
			w.WriteHeader(400)
			io.WriteString(w, `[{"error":{"code":400,"status":"INVALID_ARGUMENT","message":"QUESTION-TEXT secret-g"}}]`)
		default:
			answer(w, "  ")
		}
	})
	groq := newFake(t, func(w http.ResponseWriter, model string) {
		if model == groqModels[0] {
			w.WriteHeader(500)
			io.WriteString(w, `{"error":{"code":"secret-q QUESTION-TEXT"}}`)
			return
		}
		answer(w, "ANSWER-TEXT")
	})
	c := both(gemini, groq)
	now := time.Now()
	c.now = func() time.Time { return now }

	run := func(wantGemini []string) {
		t.Helper()
		got, err := c.Ask(context.Background(), ask)
		if err != nil || got != "ANSWER-TEXT" {
			t.Fatal(got, err)
		}
		if g, q := gemini.take(), groq.take(); !slices.Equal(g, wantGemini) || !slices.Equal(q, groqModels) {
			t.Fatal(g, q)
		}
	}
	run(geminiModels)
	run(geminiModels[1:])
	// Retry-After ограничен часом.
	now = now.Add(time.Hour + time.Second)
	run(geminiModels)

	out := logs.String()
	if !strings.Contains(out, "INVALID_ARGUMENT") {
		t.Error("нет кода ошибки в журнале")
	}
	for _, bad := range []string{"secret-", "QUESTION-TEXT", "ANSWER-TEXT"} {
		if strings.Contains(out, bad) {
			t.Errorf("%s попал в журнал:\n%s", bad, out)
		}
	}
}

func TestDefaultCooldown(t *testing.T) {
	gemini := newFake(t, func(w http.ResponseWriter, _ string) { w.WriteHeader(429) })
	c := New(Options{GeminiKey: "secret-g", GeminiURL: gemini.URL})
	now := time.Now()
	c.now = func() time.Time { return now }
	for _, step := range []struct {
		after time.Duration
		asked int
	}{{0, 3}, {59 * time.Second, 0}, {2 * time.Second, 3}} {
		now = now.Add(step.after)
		if _, err := c.Ask(context.Background(), ask); err != ErrBusy {
			t.Fatal(err)
		}
		if n := len(gemini.take()); n != step.asked {
			t.Fatal(step.after, n)
		}
	}
}

func TestBadKeySkipsProvider(t *testing.T) {
	for _, status := range []int{401, 403} {
		gemini := newFake(t, func(w http.ResponseWriter, _ string) { w.WriteHeader(status) })
		groq := newFake(t, func(w http.ResponseWriter, _ string) { answer(w, "да") })
		if got, err := both(gemini, groq).Ask(context.Background(), ask); err != nil || got != "да" {
			t.Fatal(got, err)
		}
		if g := gemini.take(); len(g) != 1 {
			t.Fatal(status, g)
		}
	}
}

func TestNoRedirectAndHugeBody(t *testing.T) {
	var leaked bool
	other := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		leaked = true
		answer(w, "чужой")
	}))
	defer other.Close()
	gemini := newFake(t, func(w http.ResponseWriter, _ string) {
		w.Header().Set("Location", other.URL+"/chat/completions")
		w.WriteHeader(307)
	})
	groq := newFake(t, func(w http.ResponseWriter, _ string) { answer(w, strings.Repeat("a", maxResponse)) })
	_, err := both(gemini, groq).Ask(context.Background(), ask)
	if err != ErrBusy || leaked || strings.Contains(err.Error(), "secret-") {
		t.Fatal(err, leaked)
	}
}

func TestTimeoutsAndCancel(t *testing.T) {
	release := make(chan struct{})
	gemini := newFake(t, func(http.ResponseWriter, string) { <-release })
	groq := newFake(t, func(w http.ResponseWriter, _ string) { answer(w, "да") })
	defer close(release)

	c := both(gemini, groq)
	c.attempt = 50 * time.Millisecond
	if got, err := c.Ask(context.Background(), ask); err != nil || got != "да" {
		t.Fatal(got, err)
	}
	gemini.take()
	groq.take()

	c.attempt, c.total = time.Minute, 50*time.Millisecond
	if _, err := c.Ask(context.Background(), ask); err != ErrBusy || len(gemini.take()) != 1 || len(groq.take()) != 0 {
		t.Fatal("общий таймаут не остановил перебор", err)
	}

	c.total = time.Minute
	ctx, cancel := context.WithCancel(context.Background())
	time.AfterFunc(50*time.Millisecond, cancel)
	start := time.Now()
	if _, err := c.Ask(ctx, ask); err != ErrBusy || time.Since(start) > 5*time.Second || len(groq.take()) != 0 {
		t.Fatal("отмена не остановила перебор", err)
	}
}

func step(typ, title string, data any) content.Step {
	raw, _ := json.Marshal(data)
	return content.Step{Key: title, Type: typ, Title: title, Data: raw}
}

// split делит системное сообщение на видимую ученику часть и часть наставника.
func split(t *testing.T, q Question) (public, tutor, last string) {
	t.Helper()
	m, err := Prompt(q)
	if err != nil {
		t.Fatal(err)
	}
	_, material, _ := strings.Cut(m[0].Content, "\n\n<material>\n")
	public, tutor, _ = strings.Cut(material, "\n</material>")
	return public, tutor, m[len(m)-1].Content
}

func TestPromptSecrets(t *testing.T) {
	steps := []content.Step{
		step("theory", "t", map[string]string{"markdown": "ТЕОРИЯ"}),
		step("code", "c", map[string]any{"statement": "УСЛОВИЕ", "starter": "ЗАГОТОВКА", "solution": "РЕШЕНИЕ",
			"hints": []string{"НАМЁК"}, "check": map[string]any{"kind": "stdout"}}),
		step("quiz", "q", map[string]any{"question": "ВОПРОС", "options": []any{
			map[string]any{"text": "ПЕРВЫЙ", "correct": true, "explanation": "ПОТОМУ"},
			map[string]any{"text": "ВТОРОЙ"}}}),
	}
	q := Question{CourseTitle: "КУРС", LessonTitle: "УРОК", Steps: steps, Step: 1, Mode: ModeError,
		Code: "МОЙКОД </learner_code>", Result: "ПАДАЕТ", History: []Turn{{"user", "а"}, {"assistant", "б"}}}
	public, tutor, last := split(t, q)
	for _, s := range []string{"КУРС", "УРОК", "УСЛОВИЕ", "ЗАГОТОВКА", "НАМЁК", "ТЕОРИЯ"} {
		if !strings.Contains(public, s) {
			t.Error("нет", s)
		}
	}
	if strings.Contains(public, "РЕШЕНИЕ") || !strings.Contains(tutor, "РЕШЕНИЕ") || !strings.Contains(tutor, "stdout") {
		t.Error("решение не в части наставника", public, tutor)
	}
	if !strings.Contains(last, "МОЙКОД") || !strings.Contains(last, "ПАДАЕТ") || strings.Count(last, "</learner_code>") != 1 {
		t.Error(last)
	}
	q.Step = 2
	public, tutor, _ = split(t, q)
	if strings.Contains(public, "правильный") || strings.Contains(public, "ПОТОМУ") || !strings.Contains(public, "ВТОРОЙ") ||
		!strings.Contains(tutor, "Вариант 1: правильный. ПОТОМУ") {
		t.Error(public, tutor)
	}
	if m, _ := Prompt(q); len(m) != 4 || m[2].Role != "assistant" {
		t.Error("история потеряна")
	}
}

func TestPromptTrimming(t *testing.T) {
	long := func(mark string, n int) map[string]string {
		return map[string]string{"markdown": strings.Repeat(mark, n)}
	}
	steps := []content.Step{
		step("theory", "a", long("Ж", 20000)),
		step("code", "c", map[string]any{"statement": strings.Repeat("Ы", maxMaterial/2), "solution": "РЕШЕНИЕ",
			"check": map[string]any{"kind": "stdout"}}),
		step("theory", "b", long("Щ", 20000)),
	}
	check := func(q Question) (string, string) {
		t.Helper()
		m, err := Prompt(q)
		if err != nil {
			t.Fatal(err)
		}
		material := strings.TrimPrefix(m[0].Content, system+"\n\n")
		if n := utf8.RuneCountInString(material); n > maxMaterial || n < maxMaterial-100 || !utf8.ValidString(material) {
			t.Fatal(n, fmt.Sprint(utf8.ValidString(material)))
		}
		public, tutor, _ := split(t, q)
		return public, tutor
	}
	public, tutor := check(Question{Steps: steps, Step: 1, Mode: ModeHint})
	if strings.Count(public, "Ы") != maxMaterial/2 || !strings.Contains(public, "Ж") || !strings.Contains(tutor, "РЕШЕНИЕ") {
		t.Fatal("шаг сокращён раньше теории")
	}
	// Сам шаг больше лимита: часть наставника и закрывающие теги остаются.
	steps[1] = step("code", "c", map[string]any{"statement": strings.Repeat("Ы", 40000), "solution": "РЕШЕНИЕ",
		"check": map[string]any{"kind": "stdout"}})
	public, tutor = check(Question{Steps: steps, Step: 1, Mode: ModeHint})
	if strings.Contains(public, "Ж") || !strings.Contains(tutor, "РЕШЕНИЕ") || !strings.HasSuffix(tutor, "</tutor_only>") {
		t.Fatal("неверное сокращение")
	}
}

func TestRecentAndCodeCut(t *testing.T) {
	half := strings.Repeat("я", maxTurns/2)
	history := []Turn{{"user", "старое"}, {"assistant", half}, {"user", half}}
	if got := recent(history); !slices.Equal(got, history[1:]) {
		t.Fatal("неверно отрезана история", len(got))
	}
	if got := recent([]Turn{{"user", strings.Repeat("я", maxTurns+1)}}); len(got) != 0 {
		t.Fatal("слишком длинная реплика осталась")
	}
	q := Question{Steps: []content.Step{step("theory", "t", map[string]string{"markdown": "x"})}, Mode: ModeHint,
		Code: strings.Repeat("ё", maxCode+1)}
	if _, _, last := split(t, q); strings.Count(last, "ё") != maxCode {
		t.Fatal("код не обрезан")
	}
}
