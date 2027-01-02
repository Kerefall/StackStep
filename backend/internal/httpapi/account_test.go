package httpapi

import (
	"bytes"
	"context"
	"io"
	"log/slog"
	"net/http"
	"strings"
	"testing"
)

func (e *env) count(query string) int {
	e.t.Helper()
	var n int
	if err := e.db.QueryRow(context.Background(), query).Scan(&n); err != nil {
		e.t.Fatal(err)
	}
	return n
}

// raw возвращает ответ целиком: для проверки заголовков.
func (c *client) raw(method, path, body, origin string) (*http.Response, string) {
	c.t.Helper()
	req := must(http.NewRequest(method, c.srv.URL+path, strings.NewReader(body)))
	req.Header.Set("Origin", origin)
	if body != "" {
		req.Header.Set("Content-Type", "application/json")
	}
	res := must(c.http.Do(req))
	defer res.Body.Close()
	return res, string(must(io.ReadAll(res.Body)))
}

func TestDeleteAccount(t *testing.T) {
	e := newEnv(t)
	e.seed()
	gone, other := e.register("gone@test.ru"), e.register("other@test.ru")
	for _, c := range []*client{gone, other} {
		c.do("PUT", "/api/progress/sample/two/task", obj{"code": "a"}, 200)
	}
	second := e.client()
	second.do("POST", "/api/auth/login", obj{"email": "gone@test.ru", "password": "password1"}, 200)
	if _, err := e.db.Exec(context.Background(), `INSERT INTO password_resets (token_hash, user_id, expires_at)
		SELECT '\x01', id, now() + interval '1 hour' FROM users WHERE email = 'gone@test.ru'`); err != nil {
		t.Fatal(err)
	}
	in := obj{"password": "password1"}

	e.client().do("DELETE", "/api/me", in, 401)
	res, _ := gone.raw("DELETE", "/api/me", `{"password":"password1"}`, "https://evil.test")
	eq(t, res.StatusCode, 403)
	eq(t, at(gone.do("DELETE", "/api/me", obj{"password": "wrong-password"}, 403), "error", "code"), "wrong_password")
	gone.do("DELETE", "/api/me", obj{"password": strings.Repeat("a", 73)}, 403)
	gone.do("DELETE", "/api/me", nil, 400)
	eq(t, e.count(`SELECT count(*) FROM users`), 2)

	res, _ = gone.raw("DELETE", "/api/me", `{"password":"password1"}`, e.srv.URL)
	eq(t, res.StatusCode, 204)
	eq(t, res.Header.Get("Cache-Control"), "no-store")
	eq(t, len(res.Cookies()) == 1 && res.Cookies()[0].MaxAge < 0, true)
	eq(t, gone.do("GET", "/api/me", nil, 200), obj{"user": nil})
	second.do("GET", "/api/progress", nil, 401)
	eq(t, e.count(`SELECT count(*) FROM users WHERE email = 'gone@test.ru'`), 0)
	eq(t, e.count(`SELECT count(*) FROM sessions`), 1)
	eq(t, e.count(`SELECT count(*) FROM password_resets`), 0)
	eq(t, e.count(`SELECT count(*) FROM progress`), 1)
	eq(t, len(other.do("GET", "/api/progress", nil, 200)["items"].([]any)), 1)
	// Email освобождается, старый прогресс новому аккаунту не достаётся.
	eq(t, len(e.register("gone@test.ru").do("GET", "/api/progress", nil, 200)["items"].([]any)), 0)
}

func TestDeleteAccountLimit(t *testing.T) {
	e := newEnv(t)
	c := e.register("u@test.ru")
	for range newLimits().loginEmail.max {
		c.do("DELETE", "/api/me", obj{"password": "wrong-password"}, 403)
	}
	c.do("DELETE", "/api/me", obj{"password": "password1"}, 429)
	// Счётчик общий со входом.
	e.client().do("POST", "/api/auth/login", obj{"email": "u@test.ru", "password": "password1"}, 429)
}

func TestLastAdmin(t *testing.T) {
	e := newEnv(t)
	first := e.admin()
	in := obj{"password": "password1"}
	eq(t, at(first.do("DELETE", "/api/me", in, 409), "error", "code"), "last_admin")
	eq(t, at(first.do("GET", "/api/me", nil, 200), "user", "role"), "admin")
	e.register("second@test.ru")
	if _, err := e.db.Exec(context.Background(), `UPDATE users SET role = 'admin'`); err != nil {
		t.Fatal(err)
	}
	first.do("DELETE", "/api/me", in, 204)
	eq(t, e.count(`SELECT count(*) FROM users WHERE role = 'admin'`), 1)
}

func TestExport(t *testing.T) {
	e := newEnv(t)
	e.seed()
	res, _ := e.client().raw("GET", "/api/me/export", "", "")
	eq(t, res.StatusCode, 401)
	c, other := e.register("u@test.ru"), e.register("other@test.ru")
	c.do("PUT", "/api/progress/sample/two/task", obj{"code": "мой код"}, 200)
	other.do("PUT", "/api/progress/sample/two/task", obj{"code": "чужой код"}, 200)

	res, body := c.raw("GET", "/api/me/export", "", "")
	eq(t, res.StatusCode, 200)
	eq(t, res.Header.Get("Content-Disposition"), `attachment; filename="stackstep-data.json"`)
	eq(t, res.Header.Get("Cache-Control"), "no-store")
	out := c.do("GET", "/api/me/export", nil, 200)
	eq(t, len(out), 4)
	eq(t, out["email"], "u@test.ru")
	eq(t, out["name"], "Имя")
	eq(t, out["createdAt"] != "", true)
	eq(t, at(out, "progress", 0, "code"), "мой код")
	for _, secret := range []string{"чужой", "other@test.ru", "$2a$", "password", "token", "hash"} {
		if strings.Contains(body, secret) {
			t.Fatalf("в выгрузке есть %q: %s", secret, body)
		}
	}
}

func TestCacheHeaders(t *testing.T) {
	e := newEnv(t)
	e.seed()
	c := e.admin()
	for _, path := range []string{"/api/courses", "/api/courses/sample", "/api/courses/sample/lessons/one"} {
		res, _ := c.raw("GET", path, "", "")
		eq(t, res.Header.Get("Cache-Control"), publicCache)
		eq(t, res.Header.Values("Set-Cookie"), nil)
	}
	for _, path := range []string{"/api/me", "/api/me/export", "/api/progress", "/api/admin/courses", "/api/assistant",
		"/api/health", "/api/courses/none", "/api/courses/sample/lessons/none", "/api/nothing"} {
		res, _ := c.raw("GET", path, "", "")
		eq(t, res.Header.Get("Cache-Control"), "no-store")
	}
}

func TestClientErrors(t *testing.T) {
	var log bytes.Buffer
	old := slog.Default()
	slog.SetDefault(slog.New(slog.NewJSONHandler(&log, nil)))
	t.Cleanup(func() { slog.SetDefault(old) })
	e := newEnv(t)
	c := e.client()
	send := func(body, origin string, want int) {
		t.Helper()
		res, out := c.raw("POST", "/api/client-errors", body, origin)
		if res.StatusCode != want || res.Header.Get("Cache-Control") != "no-store" {
			t.Fatalf("%s: %d %s", body, res.StatusCode, out)
		}
	}
	send(`{"message":"Сломалось у kid@mail.ru","stack":"at f (https://s.ru/a.js?token=SECRET:1:2)","path":"/reset?token=SECRET"}`, e.srv.URL, 204)
	got := log.String()
	for _, want := range []string{"ошибка в браузере", "[email]", "a.js:1:2", `"path":"/reset"`} {
		if !strings.Contains(got, want) {
			t.Fatalf("нет %q: %s", want, got)
		}
	}
	if strings.Contains(got, "SECRET") || strings.Contains(got, "kid@") {
		t.Fatalf("лишнее в журнале: %s", got)
	}
	log.Reset()
	send(`{"message":"x","path":"/"}`, "https://evil.test", 403)
	send(`{"message":"x","path":"/","code":"print(1)"}`, e.srv.URL, 400)
	send(`{"message":"","path":"/"}`, e.srv.URL, 400)
	send(`{"message":"x","path":"https://evil.test/"}`, e.srv.URL, 400)
	send(`{"message":"`+strings.Repeat("я", maxErrMessage+1)+`","path":"/"}`, e.srv.URL, 400)
	send(`{"message":"x","stack":"`+strings.Repeat("a", maxErrStack+1)+`","path":"/"}`, e.srv.URL, 400)
	send(`[1]`, e.srv.URL, 400)
	send(`{"message":"`+strings.Repeat("a", clientErrorBody)+`","path":"/"}`, e.srv.URL, 413)
	if strings.Contains(log.String(), "ошибка в браузере") {
		t.Fatalf("отклонённое попало в журнал: %s", log.String())
	}

	e.api.limits.errorIP.max = 20
	e.api.limits.errorSite.max = 2 // одно принятое сообщение уже посчитано
	send(`{"message":"x","path":"/"}`, e.srv.URL, 204)
	send(`{"message":"x","path":"/"}`, e.srv.URL, 429)
	e.api.limits.errorIP.max = 1
	e.api.limits.errorSite.max = 100
	send(`{"message":"x","path":"/"}`, e.srv.URL, 429)
}

// Класс за одним адресом: 60 регистраций и входов подряд.
func TestClassBehindOneIP(t *testing.T) {
	l := newLimits()
	const class = 60
	for name, max := range map[string]int{"register": l.registerIP.max, "login": l.loginIP.max, "ask": l.askGuest[0].max} {
		if max < 2*class {
			t.Errorf("%s: %d мало для класса", name, max)
		}
	}
	e := newEnv(t)
	for i := range class {
		email := "s" + string(rune('a'+i/26)) + string(rune('a'+i%26)) + "@test.ru"
		e.register(email).do("POST", "/api/auth/login", obj{"email": email, "password": "password1"}, 200)
	}
}
