package httpapi

import (
	"bytes"
	"compress/gzip"
	"fmt"
	"io"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

func TestClientIP(t *testing.T) {
	prod, dev := &Server{production: true}, &Server{}
	cases := []struct {
		s               *Server
		peer, xff, want string
	}{
		{prod, "10.0.0.1:1", "6.6.6.6, 203.0.113.5, 172.68.1.1, 10.1.2.3", "203.0.113.5"},
		{prod, "10.0.0.1:1", "203.0.113.5", "203.0.113.5"},
		{prod, "10.0.0.1:1", "", "10.0.0.1"},
		{prod, "10.0.0.1:1", "мусор, 172.68.1.1", "172.68.1.1"},
		{prod, "10.0.0.1:1", "1.1.1.1, 2a00:1450::7, 2606:4700::1", "2a00:1450::7"},
		{prod, "198.51.100.1:1", "6.6.6.6", "198.51.100.1"},
		{dev, "127.0.0.1:1", "6.6.6.6", "127.0.0.1"},
	}
	for _, c := range cases {
		r := httptest.NewRequest("GET", "/", nil)
		r.RemoteAddr = c.peer
		r.Header.Set("X-Forwarded-For", c.xff)
		if got := c.s.clientIP(r); got != c.want {
			t.Errorf("%s %q: %s, ожидалось %s", c.peer, c.xff, got, c.want)
		}
	}
	if ipKey("2a00:1450::7") != ipKey("2a00:1450::8") {
		t.Error("адреса одной /64 считаются разными")
	}
}

func TestLimiterBounded(t *testing.T) {
	l := newLimiter(1, time.Minute)
	now := time.Now()
	l.now = func() time.Time { return now }
	for i := range maxLimitKeys * 3 {
		l.allow(fmt.Sprint(i))
	}
	if len(l.hits) > maxLimitKeys {
		t.Errorf("ключей %d", len(l.hits))
	}
	l.allow("k")
	if l.allow("k") == 0 {
		t.Error("лимит не сработал")
	}
	now = now.Add(time.Minute)
	if l.allow("k") != 0 {
		t.Error("окно не сбросилось")
	}
}

func TestHasNUL(t *testing.T) {
	for in, want := range map[string]bool{`"\u0000"`: true, `"\\u0000"`: false, `"\\\u0000"`: true, `"\n"`: false} {
		if hasNUL([]byte(in)) != want {
			t.Errorf("%s", in)
		}
	}
}

func TestStatic(t *testing.T) {
	dir := t.TempDir()
	big := strings.Repeat("console.log(1)\n", 200)
	var gz bytes.Buffer
	zw := gzip.NewWriter(&gz)
	io.WriteString(zw, "wasm-bytes")
	zw.Close()
	for name, data := range map[string]string{
		"index.html": "<html>app</html>", "assets/app-1.js": big, "react-sandbox.html": "<html>s</html>", ".env": "secret",
		"go-toolchain/manifest.json": "{}", "go-toolchain/abc/compile.wasm": "wasm-bytes", "go-toolchain/abc/compile.wasm.gz": gz.String(),
		"runtimes/python/manifest.json": "{}", "runtimes/python/abc/x/core.zip": "zip",
	} {
		p := filepath.Join(dir, name)
		if err := os.MkdirAll(filepath.Dir(p), 0o755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(p, []byte(data), 0o644); err != nil {
			t.Fatal(err)
		}
	}
	h := (&Server{static: newStatic(dir)}).Handler()
	get := func(path string, headers ...string) *httptest.ResponseRecorder {
		r := httptest.NewRequest("GET", path, nil)
		for i := 0; i < len(headers); i += 2 {
			r.Header.Set(headers[i], headers[i+1])
		}
		w := httptest.NewRecorder()
		h.ServeHTTP(w, r)
		return w
	}
	const immutable = "public, max-age=31536000, immutable"
	for _, c := range []struct {
		path, cache string
		status      int
		body        string
	}{
		{"/", "no-cache", 200, "app"},
		{"/courses/go", "no-cache", 200, "app"},
		{"/reset?token=x", "no-cache", 200, "app"},
		{"/assets/app-1.js", immutable, 200, "console"},
		{"/assets/none.js", "no-store", 404, ""},
		{"/assets/none", "no-store", 404, ""},
		{"/favicon.ico", "no-store", 404, ""},
		{"/.env", "no-store", 404, ""},
		{"/assets/../../etc/passwd", "no-cache", 200, "app"},
		{"/go-toolchain/manifest.json", "no-cache", 200, "{}"},
		{"/go-toolchain/abc/compile.wasm", immutable, 200, "wasm-bytes"},
		{"/go-toolchain/abc/none", "no-store", 404, ""},
		{"/runtimes/python/manifest.json", "no-cache", 200, "{}"},
		{"/runtimes/python/abc/x/core.zip", immutable, 200, "zip"},
		{"/runtimes/python/none", "no-store", 404, ""},
	} {
		w := get(c.path)
		if w.Code == 301 || w.Code == 307 { // ServeMux приводит путь к каноничному
			w = get(w.Header().Get("Location"))
		}
		if w.Code != c.status || w.Header().Get("Cache-Control") != c.cache || !strings.Contains(w.Body.String(), c.body) {
			t.Errorf("%s: %d %q %q", c.path, w.Code, w.Header().Get("Cache-Control"), w.Body)
		}
	}

	w := get("/go-toolchain/abc/compile.wasm", "Accept-Encoding", "br, gzip", "Range", "bytes=0-1")
	hd := w.Header()
	if w.Code != 200 || hd.Get("Content-Encoding") != "gzip" || hd.Get("Content-Type") != "application/wasm" ||
		hd.Get("Vary") != "Accept-Encoding" || hd.Get("Content-Length") != fmt.Sprint(gz.Len()) || !bytes.Equal(w.Body.Bytes(), gz.Bytes()) {
		t.Errorf("gz: %d %v", w.Code, hd)
	}
	if get("/go-toolchain/abc/compile.wasm", "Accept-Encoding", "gzip;q=0").Header().Get("Content-Encoding") != "" {
		t.Error("gzip;q=0 не учтён")
	}
	w = get("/assets/app-1.js", "Accept-Encoding", "gzip")
	zr, err := gzip.NewReader(w.Body)
	if err != nil {
		t.Fatal(err)
	}
	if b, _ := io.ReadAll(zr); string(b) != big {
		t.Error("текст сжат неверно")
	}
	if get("/", "If-None-Match", get("/").Header().Get("ETag")).Code != 304 {
		t.Error("нет 304 по ETag")
	}

	w = get("/react-sandbox.html")
	if !strings.HasPrefix(w.Header().Get("Content-Security-Policy"), "sandbox allow-scripts;") ||
		w.Header().Get("X-Frame-Options") != "SAMEORIGIN" || w.Header().Get("Access-Control-Allow-Origin") != "*" {
		t.Errorf("песочница: %v", w.Header())
	}
	main := get("/").Header()
	if strings.Contains(main.Get("Content-Security-Policy"), "'unsafe-eval'") || main.Get("Access-Control-Allow-Origin") != "" {
		t.Errorf("главная: %v", main)
	}
	if get("/runtimes/python/manifest.json").Header().Get("Access-Control-Allow-Origin") != "*" {
		t.Error("нет CORS у сред выполнения")
	}
	r := httptest.NewRequest("POST", "/", nil)
	pw := httptest.NewRecorder()
	h.ServeHTTP(pw, r)
	if pw.Code != 405 {
		t.Errorf("POST /: %d", pw.Code)
	}
}

func TestSameOrigin(t *testing.T) {
	prod, dev := &Server{production: true}, &Server{}
	for _, c := range []struct {
		s            *Server
		origin, host string
		want         bool
	}{
		{prod, "https://x.ru", "x.ru", true},
		{prod, "http://x.ru", "x.ru", false},
		{prod, "https://evil.ru", "x.ru", false},
		{prod, "http://localhost:5173", "localhost:8080", false},
		{prod, "", "x.ru", false},
		{dev, "http://localhost:5173", "localhost:8080", true},
		{dev, "http://evil.ru", "localhost:8080", false},
	} {
		r := httptest.NewRequest("POST", "/api/x", nil)
		r.Host = c.host
		r.Header.Set("Origin", c.origin)
		if c.s.sameOrigin(r) != c.want {
			t.Errorf("%s -> %s: ожидалось %v", c.origin, c.host, c.want)
		}
	}
}
