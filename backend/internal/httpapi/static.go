package httpapi

import (
	"bytes"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"log/slog"
	"mime"
	"net/http"
	"os"
	"path"
	"strconv"
	"strings"
	"time"
)

// Среды выполнения весят десятки мегабайт, на медленной сети они не укладываются в общий WriteTimeout.
const staticWriteTimeout = 15 * time.Minute

const maxDynamicGzip = 4 << 20

const sandboxPage = "react-sandbox.html"

var contentTypes = map[string]string{
	".html":  "text/html; charset=utf-8",
	".js":    "text/javascript; charset=utf-8",
	".mjs":   "text/javascript; charset=utf-8",
	".css":   "text/css; charset=utf-8",
	".json":  "application/json",
	".map":   "application/json",
	".svg":   "image/svg+xml",
	".txt":   "text/plain; charset=utf-8",
	".wasm":  "application/wasm",
	".woff2": "font/woff2",
	".ico":   "image/x-icon",

	".webmanifest": "application/manifest+json",
}

type staticFiles struct {
	fsys fs.FS
}

func newStatic(dir string) *staticFiles {
	if _, err := os.Stat(path.Join(dir, "index.html")); err != nil {
		slog.Warn("собранный фронтенд не найден, работает только API", "dir", dir)
	}
	return &staticFiles{fsys: os.DirFS(dir)}
}

func (s *staticFiles) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet && r.Method != http.MethodHead {
		w.Header().Set("Allow", "GET, HEAD")
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}
	http.NewResponseController(w).SetWriteDeadline(time.Now().Add(staticWriteTimeout))
	name := strings.TrimPrefix(path.Clean(r.URL.Path), "/")
	if name == "" {
		name = "index.html"
	}
	// Статические страницы курсов и уроков лежат в <адрес>/index.html.
	if s.serveFile(w, r, name) || (!strings.Contains(path.Base(name), ".") && s.serveFile(w, r, name+"/index.html")) {
		return
	}
	// Запрос за файлом не должен получить HTML: браузер примет его за скрипт или закэширует.
	if hasPrefix(name, "assets/", "go-toolchain/", "runtimes/") || strings.Contains(path.Base(name), ".") ||
		(!s.serveFile(w, r, "app.html") && !s.serveFile(w, r, "index.html")) {
		w.Header().Set("Cache-Control", "no-store")
		http.Error(w, "404 not found", http.StatusNotFound)
	}
}

func hasPrefix(s string, prefixes ...string) bool {
	for _, p := range prefixes {
		if strings.HasPrefix(s, p) {
			return true
		}
	}
	return false
}

// cacheControl: вечный кэш получают assets/*, go-toolchain/<hash>/* и runtimes/<name>/<hash>/*.
func cacheControl(name string) string {
	depth := strings.Count(name, "/")
	if strings.HasPrefix(name, "assets/") ||
		(strings.HasPrefix(name, "go-toolchain/") && depth >= 2) ||
		(strings.HasPrefix(name, "runtimes/") && depth >= 3) {
		return "public, max-age=31536000, immutable"
	}
	return "no-cache"
}

func (s *staticFiles) open(name string) (fs.File, fs.FileInfo, error) {
	if !fs.ValidPath(name) || strings.ContainsAny(name, "\x00\\") || strings.HasPrefix(name, ".") || strings.Contains(name, "/.") {
		return nil, nil, fs.ErrNotExist
	}
	f, err := s.fsys.Open(name)
	if err != nil {
		return nil, nil, err
	}
	info, err := f.Stat()
	if err == nil && !info.Mode().IsRegular() {
		err = fs.ErrNotExist
	}
	if err != nil {
		f.Close()
		return nil, nil, err
	}
	return f, info, nil
}

// serveFile возвращает false, если файла нет.
func (s *staticFiles) serveFile(w http.ResponseWriter, r *http.Request, name string) bool {
	f, info, err := s.open(name)
	if err != nil {
		if !errors.Is(err, fs.ErrNotExist) {
			slog.Warn("статический файл", "name", name, "err", err)
		}
		return false
	}
	defer f.Close()

	ctype := contentTypes[path.Ext(name)]
	if ctype == "" {
		ctype = mime.TypeByExtension(path.Ext(name))
	}
	if ctype == "" {
		ctype = "application/octet-stream"
	}
	gz, gzInfo, gzErr := s.open(name + ".gz")
	if gzErr == nil {
		defer gz.Close()
	}
	compressible := gzErr == nil || (isText(ctype) && info.Size() >= gzipMin && info.Size() <= maxDynamicGzip)
	useGzip := compressible && acceptsGzip(r)

	body, size := f.(io.ReadSeeker), int64(0)
	switch {
	case useGzip && gzErr == nil:
		body, size = gz.(io.ReadSeeker), gzInfo.Size()
	case useGzip:
		raw, err := io.ReadAll(f)
		if err != nil {
			slog.Error("статический файл", "name", name, "err", err)
			return false
		}
		packed := gzipBytes(raw)
		body, size = bytes.NewReader(packed), int64(len(packed))
	}

	h := w.Header()
	h.Set("Content-Type", ctype)
	h.Set("Cache-Control", cacheControl(name))
	if name == sandboxPage {
		h.Set("Content-Security-Policy", sandboxCSP)
		h.Set("X-Frame-Options", "SAMEORIGIN")
	}
	// У песочницы непрозрачный origin, и модули со шрифтами она получает только через CORS.
	// Это публичные файлы сборки; на /api заголовок не ставится.
	if hasPrefix(name, "runtimes/", "react-sandbox") {
		h.Set("Access-Control-Allow-Origin", "*")
	}
	if compressible {
		h.Add("Vary", "Accept-Encoding")
	}
	// ETag вместо Last-Modified: при откате релиза index.html становится старше закэшированного.
	etag := fmt.Sprintf(`%x-%x`, info.Size(), info.ModTime().UnixNano())
	if useGzip {
		etag += "-gz"
		h.Set("Content-Encoding", "gzip")
		// ServeContent не ставит длину при Content-Encoding, а диапазоны сжатых байтов никому не нужны.
		h.Set("Content-Length", strconv.FormatInt(size, 10))
		r.Header.Del("Range")
	}
	h.Set("ETag", `"`+etag+`"`)
	http.ServeContent(w, r, name, time.Time{}, body)
	return true
}

func isText(ctype string) bool {
	return strings.HasPrefix(ctype, "text/") || strings.Contains(ctype, "json") || strings.Contains(ctype, "xml")
}
