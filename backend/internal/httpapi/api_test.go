package httpapi

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/http/cookiejar"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/jackc/pgx/v5"
	"golang.org/x/crypto/bcrypt"

	"github.com/Kerefall/StackStep/backend/internal/store"
	"github.com/Kerefall/StackStep/backend/internal/testdb"
)

func TestMain(m *testing.M) { testdb.Main(m) }

type env struct {
	t   *testing.T
	st  *store.Store
	db  *pgx.Conn
	srv *httptest.Server
	api *Server
}

func newEnv(t *testing.T) *env {
	st, db := testdb.New(t)
	api, err := New(st, Options{StaticDir: t.TempDir(), BcryptCost: bcrypt.MinCost})
	if err != nil {
		t.Fatal(err)
	}
	srv := httptest.NewServer(api.Handler())
	t.Cleanup(srv.Close)
	return &env{t, st, db, srv, api}
}

type client struct {
	*env
	http *http.Client
}

func (e *env) client() *client {
	jar, _ := cookiejar.New(nil)
	return &client{e, &http.Client{Jar: jar}}
}

type obj = map[string]any

// do отправляет запрос, проверяет статус и возвращает разобранный JSON.
func (c *client) do(method, path string, body any, want int) obj {
	c.t.Helper()
	var r io.Reader
	if body != nil {
		b, _ := json.Marshal(body)
		r = bytes.NewReader(b)
	}
	req, _ := http.NewRequest(method, c.srv.URL+path, r)
	req.Header.Set("Origin", c.srv.URL)
	if body != nil {
		req.Header.Set("Content-Type", "application/json")
	}
	res, err := c.http.Do(req)
	if err != nil {
		c.t.Fatal(err)
	}
	defer res.Body.Close()
	raw, _ := io.ReadAll(res.Body)
	if res.StatusCode != want {
		c.t.Fatalf("%s %s: %d, ожидалось %d: %s", method, path, res.StatusCode, want, raw)
	}
	out := obj{}
	if len(raw) > 0 {
		if err := json.Unmarshal(raw, &out); err != nil {
			c.t.Fatalf("%s: %v", raw, err)
		}
	}
	return out
}

func (e *env) register(email string) *client {
	e.t.Helper()
	c := e.client()
	c.do("POST", "/api/auth/register", obj{"email": email, "name": "Имя", "password": "password1"}, 201)
	return c
}

func (e *env) admin() *client {
	e.t.Helper()
	c := e.register("admin@test.ru")
	if _, err := e.db.Exec(context.Background(), `UPDATE users SET role='admin' WHERE email='admin@test.ru'`); err != nil {
		e.t.Fatal(err)
	}
	return c
}

func at(v any, path ...any) any {
	for _, p := range path {
		switch k := p.(type) {
		case string:
			v = v.(obj)[k]
		case int:
			v = v.([]any)[k]
		}
	}
	return v
}

func eq(t *testing.T, got, want any) {
	t.Helper()
	g, _ := json.Marshal(got)
	w, _ := json.Marshal(want)
	if !bytes.Equal(g, w) {
		t.Fatalf("получено %s, ожидалось %s", g, w)
	}
}

func TestAuthFlow(t *testing.T) {
	e := newEnv(t)
	c := e.client()
	eq(t, c.do("GET", "/api/me", nil, 200), obj{"user": nil})
	in := obj{"email": " User@Test.RU ", "name": " Аня ", "password": "password1", "role": "admin"}
	u := c.do("POST", "/api/auth/register", in, 201)
	eq(t, at(u, "user", "email"), "user@test.ru")
	eq(t, at(u, "user", "role"), "student")
	eq(t, c.do("GET", "/api/me", nil, 200), u)
	eq(t, at(c.do("POST", "/api/auth/register", in, 409), "error", "code"), "email_taken")

	var raw int
	token := ""
	for _, ck := range c.http.Jar.Cookies(must(http.NewRequest("GET", e.srv.URL, nil)).URL) {
		token = ck.Value
	}
	e.db.QueryRow(context.Background(), `SELECT count(*) FROM sessions WHERE token_hash = convert_to($1,'UTF8')`, token).Scan(&raw)
	if token == "" || raw != 0 {
		t.Error("токен сессии хранится в открытом виде")
	}

	c.do("POST", "/api/auth/logout", nil, 204)
	eq(t, c.do("GET", "/api/me", nil, 200), obj{"user": nil})
	wrong := c.do("POST", "/api/auth/login", obj{"email": "user@test.ru", "password": "password2"}, 401)
	unknown := c.do("POST", "/api/auth/login", obj{"email": "no@test.ru", "password": "password2"}, 401)
	eq(t, wrong, unknown)
	c.do("POST", "/api/auth/login", obj{"email": "USER@test.ru", "password": "password1"}, 200)
	eq(t, c.do("GET", "/api/me", nil, 200), u)

	e.db.Exec(context.Background(), `UPDATE sessions SET expires_at = now() - interval '1 second'`)
	eq(t, c.do("GET", "/api/me", nil, 200), obj{"user": nil})

	for _, bad := range []obj{
		{"email": "нет", "name": "a", "password": "password1"},
		{"email": "A <a@b.ru>", "name": "a", "password": "password1"},
		{"email": "a@b.ru", "name": " ", "password": "password1"},
		{"email": "a@b.ru", "name": "a", "password": "short"},
		{"email": "a@b.ru", "name": "a", "password": strings.Repeat("я", 37)},
		{"email": "a@b.ru", "name": "a\x00", "password": "password1"},
	} {
		c.do("POST", "/api/auth/register", bad, 400)
	}
}

func must[T any](v T, err error) T {
	if err != nil {
		panic(err)
	}
	return v
}

func TestProductionCookie(t *testing.T) {
	st, _ := testdb.New(t)
	api := must(New(st, Options{StaticDir: t.TempDir(), BcryptCost: bcrypt.MinCost, Production: true}))
	r := httptest.NewRequest("POST", "https://x.ru/api/auth/register", strings.NewReader(`{"email":"a@b.ru","name":"a","password":"password1"}`))
	r.Header.Set("Origin", "https://x.ru")
	r.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	api.Handler().ServeHTTP(w, r)
	ck := w.Header().Get("Set-Cookie")
	for _, want := range []string{"HttpOnly", "Secure", "SameSite=Lax", "Path=/", "Max-Age=2592000"} {
		if !strings.Contains(ck, want) {
			t.Errorf("нет %s в %q", want, ck)
		}
	}
}

func TestPasswordReset(t *testing.T) {
	e := newEnv(t)
	user, admin := e.register("user@test.ru"), e.admin()
	id := at(user.do("GET", "/api/me", nil, 200), "user", "id")
	link := func() string {
		r := admin.do("POST", fmt.Sprintf("/api/admin/users/%v/reset-link", id), nil, 201)
		return strings.TrimPrefix(r["path"].(string), "/reset?token=")
	}
	old, token := link(), link()
	anon := e.client()
	anon.do("POST", "/api/auth/reset", obj{"token": old, "password": "newpassword"}, 400)
	anon.do("POST", "/api/auth/reset", obj{"token": token, "password": "newpassword"}, 204)
	anon.do("POST", "/api/auth/reset", obj{"token": token, "password": "newpassword"}, 400)
	eq(t, user.do("GET", "/api/me", nil, 200), obj{"user": nil})
	// Сброс чужого пароля не разлогинивает того, кто открыл ссылку.
	admin.do("POST", "/api/auth/reset", obj{"token": link(), "password": "newpassword"}, 204)
	admin.do("GET", "/api/admin/stats", nil, 200)
	anon.do("POST", "/api/auth/login", obj{"email": "user@test.ru", "password": "password1"}, 401)
	anon.do("POST", "/api/auth/login", obj{"email": "user@test.ru", "password": "newpassword"}, 200)

	expired := link()
	e.db.Exec(context.Background(), `UPDATE password_resets SET expires_at = now() - interval '1 second'`)
	anon.do("POST", "/api/auth/reset", obj{"token": expired, "password": "newpassword"}, 400)
	admin.do("POST", "/api/admin/users/999/reset-link", nil, 404)
}

func TestOriginAndContentType(t *testing.T) {
	e := newEnv(t)
	send := func(origin, ctype, body string) int {
		req, _ := http.NewRequest("POST", e.srv.URL+"/api/auth/login", strings.NewReader(body))
		if origin != "" {
			req.Header.Set("Origin", origin)
		}
		req.Header.Set("Content-Type", ctype)
		res := must(http.DefaultClient.Do(req))
		res.Body.Close()
		return res.StatusCode
	}
	const js, body = "application/json", `{"email":"a@b.ru","password":"password1"}`
	eq(t, send("", js, body), 403)
	eq(t, send("null", js, body), 403)
	eq(t, send("http://evil.ru", js, body), 403)
	eq(t, send(e.srv.URL, "text/plain", body), 415)
	eq(t, send(e.srv.URL, js, "[]"), 400)
	eq(t, send(e.srv.URL, js, body+"{}"), 400)
	eq(t, send(e.srv.URL, js, `{"email":"`+strings.Repeat("a", 20000)+`"}`), 413)
	eq(t, send(e.srv.URL, "application/json; charset=utf-8", body), 401)
}

func TestLoginRateLimit(t *testing.T) {
	e := newEnv(t)
	c := e.client()
	for range 10 {
		c.do("POST", "/api/auth/login", obj{"email": "a@b.ru", "password": "password1"}, 401)
	}
	eq(t, at(c.do("POST", "/api/auth/login", obj{"email": "A@b.ru", "password": "password1"}, 429), "error", "code"), "rate_limited")
	c.do("POST", "/api/auth/login", obj{"email": "other@b.ru", "password": "password1"}, 401)
}

func (e *env) seed() { e.st.SyncDir(context.Background(), "../content/testdata") }

func TestPublicCourses(t *testing.T) {
	e := newEnv(t)
	e.seed()
	c := e.client()
	list := c.do("GET", "/api/courses", nil, 200)
	eq(t, at(list, "courses", 1), obj{"slug": "sample", "title": "Пример", "description": "Описание", "language": "sql",
		"level": "Начальный", "lessonCount": 2, "stepCount": 3})
	course := c.do("GET", "/api/courses/sample", nil, 200)
	eq(t, at(course, "course", "modules", 0, "lessons", 0, "steps", 1), obj{"key": "check", "type": "quiz", "title": "Вопрос"})
	one := c.do("GET", "/api/courses/sample/lessons/one", nil, 200)
	eq(t, one["prev"], nil)
	eq(t, one["next"], obj{"slug": "two", "title": "Второй"})
	two := c.do("GET", "/api/courses/sample/lessons/two", nil, 200)
	eq(t, two["prev"], obj{"slug": "one", "title": "Первый"})
	eq(t, at(two, "lesson", "steps", 0, "data", "check", "setup"), "CREATE TABLE t (id INT);\n")
	c.do("GET", "/api/courses/none", nil, 404)
	c.do("GET", "/api/courses/%00", nil, 404)
	c.do("GET", "/api/nothing", nil, 404)
	eq(t, c.do("GET", "/api/health", nil, 200), obj{"status": "ok"})

	req := must(http.NewRequest("GET", e.srv.URL+"/api/courses/sample", nil))
	res := must(http.DefaultClient.Do(req))
	res.Body.Close()
	req.Header.Set("If-None-Match", res.Header.Get("ETag"))
	res = must(http.DefaultClient.Do(req))
	res.Body.Close()
	eq(t, res.StatusCode, 304)
	eq(t, res.Header.Get("Cache-Control"), publicCache)

	// Черновик невидим и не принимает прогресс.
	if _, err := e.db.Exec(context.Background(), `UPDATE courses SET published = false WHERE slug = 'sample'`); err != nil {
		t.Fatal(err)
	}
	eq(t, len(c.do("GET", "/api/courses", nil, 200)["courses"].([]any)), 1)
	c.do("GET", "/api/courses/sample", nil, 404)
	c.do("GET", "/api/courses/sample/lessons/one", nil, 404)
	e.register("u@test.ru").do("PUT", "/api/progress/sample/one/intro", obj{"completed": true}, 404)
}

func TestProgress(t *testing.T) {
	e := newEnv(t)
	e.seed()
	e.client().do("GET", "/api/progress", nil, 401)
	c := e.register("u@test.ru")
	eq(t, c.do("GET", "/api/progress", nil, 200), obj{"items": []any{}})
	const two = "/api/progress/sample/two/task"
	eq(t, at(c.do("PUT", two, obj{"code": "a"}, 200), "item", "completed"), false)
	item := at(c.do("PUT", two, obj{"completed": true}, 200), "item")
	eq(t, at(item, "code"), "a")
	eq(t, at(c.do("PUT", two, obj{"completed": false, "code": `"\u0000"`}, 200), "item", "completed"), true)
	c.do("PUT", two, obj{"code": "a\x00"}, 400)
	c.do("PUT", two, obj{"code": strings.Repeat("a", 64<<10+1)}, 400)
	c.do("PUT", two, obj{"code": strings.Repeat("\n", 64<<10)}, 200)
	c.do("PUT", two, obj{"code": "server"}, 200)
	c.do("PUT", "/api/progress/sample/two/none", obj{"completed": true}, 404)

	merge := func(items ...obj) []any {
		t.Helper()
		return c.do("POST", "/api/progress/merge", obj{"items": items}, 200)["items"].([]any)
	}
	it := func(lesson, step string, completed bool, code any, at string) obj {
		return obj{"course": "sample", "lesson": lesson, "step": step, "completed": completed, "code": code, "updatedAt": at}
	}
	// Старый код не побеждает, completed не сбрасывается, неизвестный шаг пропускается.
	got := merge(it("two", "task", false, "old", "2020-01-01T00:00:00Z"), it("one", "intro", true, nil, "2020-01-01T00:00:00Z"),
		it("one", "none", true, nil, "2020-01-01T00:00:00Z"))
	eq(t, len(got), 2)
	eq(t, at(got, 0), it("one", "intro", true, nil, "2020-01-01T00:00:00Z"))
	eq(t, at(got, 1, "code"), "server")
	eq(t, at(got, 1, "completed"), true)
	// Время из будущего обрезается, и после этого код с сервера снова может победить.
	got = merge(it("two", "task", false, "future", "2999-01-01T00:00:00Z"))
	eq(t, at(got, 1, "code"), "future")
	eq(t, strings.HasPrefix(at(got, 1, "updatedAt").(string), "2999"), false)
	// Повторы внутри запроса сливаются между собой.
	got = merge(it("one", "check", false, "b", "2021-01-02T00:00:00Z"), it("one", "check", true, "a", "2021-01-01T00:00:00Z"))
	eq(t, at(got, 0), it("one", "check", true, "b", "2021-01-02T00:00:00Z"))

	many := make([]obj, 6001)
	for i := range many {
		many[i] = it("one", "intro", true, nil, "2020-01-01T00:00:00Z")
	}
	merge(many[:6000]...)
	c.do("POST", "/api/progress/merge", obj{"items": many}, 400)
	eq(t, e.register("other@test.ru").do("GET", "/api/progress", nil, 200), obj{"items": []any{}})
}

func TestAdminAccess(t *testing.T) {
	e := newEnv(t)
	student := e.register("s@test.ru")
	for _, p := range []string{"stats", "users", "courses", "courses/1", "lessons/1"} {
		e.client().do("GET", "/api/admin/"+p, nil, 401)
		student.do("GET", "/api/admin/"+p, nil, 403)
	}
	student.do("POST", "/api/admin/courses", obj{}, 403)
	student.do("DELETE", "/api/admin/courses/1", nil, 403)
	admin := e.admin()
	r := admin.do("GET", "/api/admin/users?q=s@&limit=1", nil, 200)
	eq(t, r["total"], 1)
	eq(t, at(r, "users", 0, "email"), "s@test.ru")
	eq(t, admin.do("GET", "/api/admin/users?q=%25", nil, 200)["total"], 0)
	admin.do("GET", "/api/admin/users?limit=x", nil, 400)
	eq(t, admin.do("GET", "/api/admin/stats", nil, 200), obj{"users": 2, "activeUsers7d": 2, "completedSteps": 0, "courses": []any{}})
}

func TestAdminCourses(t *testing.T) {
	e := newEnv(t)
	a := e.admin()
	meta := obj{"slug": "rust", "title": "Rust", "description": "", "language": "go", "level": ""}
	c := at(a.do("POST", "/api/admin/courses", meta, 201), "course")
	eq(t, at(c, "published"), false)
	eq(t, at(c, "edited"), true)
	a.do("POST", "/api/admin/courses", meta, 409)
	a.do("POST", "/api/admin/courses", obj{"slug": "Плохой", "title": "x", "language": "go"}, 400)
	a.do("POST", "/api/admin/courses", obj{"slug": "x", "title": "x", "language": "php"}, 400)
	base := fmt.Sprintf("/api/admin/courses/%v", at(c, "id"))

	newModule := func(slug string) any {
		t.Helper()
		return at(a.do("POST", base+"/modules", obj{"slug": slug, "title": slug}, 201), "module", "id")
	}
	m1, m2 := newModule("m1"), newModule("m2")
	a.do("POST", base+"/modules", obj{"slug": "m1", "title": "x"}, 409)
	newLesson := func(m any, slug string) any {
		t.Helper()
		return at(a.do("POST", fmt.Sprintf("/api/admin/modules/%v/lessons", m), obj{"slug": slug, "title": slug, "summary": "", "minutes": 5}, 201), "lesson", "id")
	}
	l1, l2 := newLesson(m1, "l1"), newLesson(m1, "l2")
	a.do("POST", fmt.Sprintf("/api/admin/modules/%v/lessons", m2), obj{"slug": "l1", "title": "x", "minutes": 5}, 409)

	lesson1 := fmt.Sprintf("/api/admin/lessons/%v", l1)
	steps := obj{"steps": []obj{{"key": "t", "type": "theory", "title": "T", "data": obj{"markdown": "# x"}},
		{"key": "c", "type": "code", "title": "C", "data": obj{"statement": "s", "starter": "", "solution": "x",
			"check": obj{"kind": "stdout", "tests": []obj{{"name": "1", "expected": "2"}}}}}}}
	l := at(a.do("PUT", lesson1+"/steps", steps, 200), "lesson")
	eq(t, at(l, "steps", 1, "data", "check", "tests", 0), obj{"name": "1", "stdin": "", "expected": "2"})
	eq(t, at(a.do("GET", lesson1, nil, 200), "lesson"), l)
	a.do("PUT", lesson1+"/steps", obj{"steps": []obj{{"key": "t", "type": "theory", "title": "T", "data": obj{}}}}, 400)
	a.do("PUT", lesson1+"/steps", obj{}, 400)
	a.do("PATCH", base, obj{"language": "sql"}, 400)

	// Порядок.
	a.do("PUT", base+"/modules/order", obj{"ids": []any{m2, m1}}, 204)
	lessonsOrder := fmt.Sprintf("/api/admin/modules/%v/lessons/order", m1)
	a.do("PUT", lessonsOrder, obj{"ids": []any{l2, l1}}, 204)
	for _, bad := range [][]any{{l2}, {l2, l2}, {l1, l2, 999}, {}} {
		a.do("PUT", lessonsOrder, obj{"ids": bad}, 400)
	}
	full := at(a.do("GET", base, nil, 200), "course")
	eq(t, at(full, "modules", 0, "id"), m2)
	eq(t, at(full, "modules", 1, "lessons", 0, "id"), l2)
	eq(t, at(full, "stepCount"), 2)

	// Публикация и перенос урока между модулями.
	a.do("PATCH", base, obj{"published": true}, 200)
	a.do("PATCH", fmt.Sprintf("/api/admin/lessons/%v", l2), obj{"moduleId": m2}, 200)
	a.do("PATCH", lesson1, obj{"moduleId": 999}, 400)
	eq(t, at(e.client().do("GET", "/api/courses/rust/lessons/l1", nil, 200), "prev", "slug"), "l2")

	// Прогресс следует за переименованием.
	a.do("PUT", "/api/progress/rust/l1/t", obj{"completed": true}, 200)
	a.do("PATCH", lesson1, obj{"slug": "first"}, 200)
	a.do("PATCH", base, obj{"slug": "rust2"}, 200)
	p := at(a.do("GET", "/api/progress", nil, 200), "items", 0)
	eq(t, []any{at(p, "course"), at(p, "lesson")}, []any{"rust2", "first"})
	eq(t, at(a.do("GET", "/api/admin/stats", nil, 200), "courses", 0), obj{"slug": "rust2", "title": "Rust", "learners": 1, "completedSteps": 1})

	c2 := at(a.do("POST", "/api/admin/courses", obj{"slug": "b", "title": "B", "language": "git"}, 201), "course", "id")
	a.do("PUT", "/api/admin/courses/order", obj{"ids": []any{c2, at(c, "id")}}, 204)
	eq(t, at(a.do("GET", "/api/admin/courses", nil, 200), "courses", 0, "id"), c2)

	a.do("PATCH", fmt.Sprintf("/api/admin/modules/%v", m1), obj{"title": "Новый"}, 200)
	a.do("DELETE", lesson1, nil, 204)
	a.do("DELETE", lesson1, nil, 404)
	a.do("DELETE", fmt.Sprintf("/api/admin/modules/%v", m1), nil, 204)
	a.do("DELETE", base, nil, 204)
	a.do("GET", base, nil, 404)
}

func TestRateLimitShared(t *testing.T) {
	e := newEnv(t)
	other, err := New(e.st, Options{StaticDir: t.TempDir(), BcryptCost: bcrypt.MinCost})
	if err != nil {
		t.Fatal(err)
	}
	second := httptest.NewServer(other.Handler())
	defer second.Close()
	body := obj{"email": "a@b.ru", "password": "password1"}
	c := e.client()
	for range 10 {
		c.do("POST", "/api/auth/login", body, 401)
	}
	e2 := *e
	e2.srv = second
	e2.client().do("POST", "/api/auth/login", body, 429)

	var plain int
	if err := e.db.QueryRow(context.Background(), `SELECT count(*) FROM rate_limits WHERE length(key) <> 32`).Scan(&plain); err != nil {
		t.Fatal(err)
	}
	eq(t, plain, 0)

	// Без счётчиков запрос не пропускается.
	if _, err := e.db.Exec(context.Background(), `DROP TABLE rate_limits`); err != nil {
		t.Fatal(err)
	}
	c.do("POST", "/api/auth/login", body, 500)
}
