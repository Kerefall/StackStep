// Package assistant обращается к языковым моделям и составляет для них запросы учебного помощника.
package assistant

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"io"
	"log/slog"
	"net/http"
	"regexp"
	"strconv"
	"strings"
	"sync"
	"time"
)

const (
	geminiURL = "https://generativelanguage.googleapis.com/v1beta/openai"
	groqURL   = "https://api.groq.com/openai/v1"

	maxResponse = 1 << 20
	maxCooldown = time.Hour
)

// ErrBusy — ни одна модель не ответила.
var ErrBusy = errors.New("помощник: ни одна модель не ответила")

type Message struct {
	Role    string `json:"role"`
	Content string `json:"content"`
}

// Options — ключи провайдеров. Адреса и таймауты задают тесты, пустые значения заменяются обычными.
type Options struct {
	GeminiKey, GroqKey string
	GeminiURL, GroqURL string
	AttemptTimeout     time.Duration
	TotalTimeout       time.Duration
}

type provider struct {
	name, url, key string
	models         []string
}

type Client struct {
	providers      []provider
	http           *http.Client
	attempt, total time.Duration
	now            func() time.Time

	mu       sync.Mutex
	cooldown map[string]time.Time // модель → до какого времени её не спрашивать
}

// New возвращает nil, если не задан ни один ключ: помощник выключен.
func New(o Options) *Client {
	var providers []provider
	add := func(name, url, def, key string, models ...string) {
		if key = strings.TrimSpace(key); key == "" {
			return
		}
		if url == "" {
			url = def
		}
		providers = append(providers, provider{name, url, key, models})
	}
	// Первой стоит быстрая модель: на бесплатном ключе старшие часто не отвечают и по 20 секунд.
	add("Google Gemini", o.GeminiURL, geminiURL, o.GeminiKey, "gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-helium")
	add("Groq", o.GroqURL, groqURL, o.GroqKey, "openai/gpt-oss-120b", "openai/gpt-oss-20b")
	if providers == nil {
		return nil
	}
	if o.AttemptTimeout == 0 {
		o.AttemptTimeout = 12 * time.Second
	}
	if o.TotalTimeout == 0 {
		o.TotalTimeout = 45 * time.Second
	}
	return &Client{
		providers: providers,
		// Переход по перенаправлению мог бы унести ключ на чужой адрес.
		http: &http.Client{CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }},

		attempt: o.AttemptTimeout, total: o.TotalTimeout,
		now: time.Now, cooldown: map[string]time.Time{},
	}
}

// Provider называет тех, кому уходят вопросы; для выключенного помощника — пустая строка.
func (c *Client) Provider() string {
	if c == nil {
		return ""
	}
	names := make([]string, len(c.providers))
	for i, p := range c.providers {
		names[i] = p.name
	}
	return strings.Join(names, " или ")
}

// Ask перебирает модели по порядку до первого непустого ответа.
func (c *Client) Ask(ctx context.Context, messages []Message) (string, error) {
	ctx, cancel := context.WithTimeout(ctx, c.total)
	defer cancel()
	for _, p := range c.providers {
		for _, model := range p.models {
			if ctx.Err() != nil {
				return "", ErrBusy
			}
			if c.cooling(model) {
				continue
			}
			answer, status := c.try(ctx, p, model, messages)
			if answer != "" {
				return answer, nil
			}
			// Ключ не принят: остальные модели этого провайдера ответят так же.
			if status == http.StatusUnauthorized || status == http.StatusForbidden {
				break
			}
		}
	}
	return "", ErrBusy
}

// try делает одну попытку. Пустой ответ означает неудачу; status равен 0, если HTTP-ответа не было.
func (c *Client) try(ctx context.Context, p provider, model string, messages []Message) (answer string, status int) {
	ctx, cancel := context.WithTimeout(ctx, c.attempt)
	defer cancel()
	start := time.Now()
	var code string
	// В журнал не попадают ни ключ, ни тексты, ни сообщения об ошибках провайдера.
	defer func() {
		level := slog.LevelInfo
		if answer == "" {
			level = slog.LevelWarn
		}
		slog.Log(context.Background(), level, "помощник: запрос к модели", "provider", p.name, "model", model,
			"status", status, "code", code, "ms", time.Since(start).Milliseconds())
	}()

	body, err := json.Marshal(map[string]any{
		"model": model, "messages": messages, "reasoning_effort": "low",
		"max_tokens": 2000, // сюда входят и токены размышлений
	})
	if err != nil {
		return "", 0
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, p.url+"/chat/completions", bytes.NewReader(body))
	if err != nil {
		return "", 0
	}
	req.Header.Set("Authorization", "Bearer "+p.key)
	req.Header.Set("Content-Type", "application/json")
	res, err := c.http.Do(req)
	if err != nil {
		return "", 0
	}
	defer res.Body.Close()
	status = res.StatusCode
	if status == http.StatusTooManyRequests {
		c.cool(model, res.Header.Get("Retry-After"))
	}
	raw, err := io.ReadAll(io.LimitReader(res.Body, maxResponse+1))
	if err != nil || len(raw) > maxResponse {
		return "", status
	}
	if status != http.StatusOK {
		code = errorCode(raw)
		return "", status
	}
	var out struct {
		Choices []struct {
			Message struct {
				Content string `json:"content"`
			} `json:"message"`
		} `json:"choices"`
	}
	if json.Unmarshal(raw, &out) != nil || len(out.Choices) == 0 {
		return "", status
	}
	return strings.TrimSpace(out.Choices[0].Message.Content), status
}

var codeRe = regexp.MustCompile(`^[A-Za-z0-9_.-]{1,64}$`)

// errorCode достаёт из ошибки провайдера только короткий код. Gemini присылает объект в массиве.
func errorCode(raw []byte) string {
	type body struct {
		Error struct {
			Status any `json:"status"`
			Code   any `json:"code"`
		} `json:"error"`
	}
	var one body
	var many []body
	if json.Unmarshal(raw, &one) != nil && json.Unmarshal(raw, &many) == nil && len(many) > 0 {
		one = many[0]
	}
	for _, v := range []any{one.Error.Status, one.Error.Code} {
		if s, ok := v.(string); ok && codeRe.MatchString(s) {
			return s
		}
	}
	return ""
}

func (c *Client) cooling(model string) bool {
	c.mu.Lock()
	defer c.mu.Unlock()
	return c.now().Before(c.cooldown[model])
}

func (c *Client) cool(model, retryAfter string) {
	wait := time.Minute
	if n, err := strconv.Atoi(retryAfter); err == nil && n > 0 {
		wait = time.Duration(min(n, int(maxCooldown/time.Second))) * time.Second
	} else if at, err := http.ParseTime(retryAfter); err == nil && at.After(c.now()) {
		wait = min(at.Sub(c.now()), maxCooldown)
	}
	c.mu.Lock()
	defer c.mu.Unlock()
	c.cooldown[model] = c.now().Add(wait)
}
