package httpapi

import (
	"bytes"
	"compress/gzip"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"strconv"
	"strings"
	"sync"
)

const gzipMin = 1024

var gzipPool = sync.Pool{New: func() any { return gzip.NewWriter(io.Discard) }}

func gzipBytes(b []byte) []byte {
	var out bytes.Buffer
	zw := gzipPool.Get().(*gzip.Writer)
	defer gzipPool.Put(zw)
	zw.Reset(&out)
	zw.Write(b)
	zw.Close()
	return out.Bytes()
}

func acceptsGzip(r *http.Request) bool {
	for _, part := range strings.Split(strings.Join(r.Header.Values("Accept-Encoding"), ","), ",") {
		name, params, _ := strings.Cut(part, ";")
		if !strings.EqualFold(strings.TrimSpace(name), "gzip") {
			continue
		}
		q, found := strings.CutPrefix(strings.ReplaceAll(strings.ToLower(params), " ", ""), "q=")
		if !found {
			return true
		}
		v, err := strconv.ParseFloat(q, 64)
		return err == nil && v > 0
	}
	return false
}

func ok(w http.ResponseWriter, r *http.Request, v any) error {
	return writeJSON(w, r, http.StatusOK, v)
}

func created(w http.ResponseWriter, r *http.Request, v any) error {
	return writeJSON(w, r, http.StatusCreated, v)
}

func noContent(w http.ResponseWriter) error {
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(http.StatusNoContent)
	return nil
}

func writeJSON(w http.ResponseWriter, r *http.Request, status int, v any) error {
	body, err := json.Marshal(v)
	if err != nil {
		return err
	}
	w.Header().Set("Cache-Control", "no-store")
	writeBody(w, r, status, body)
	return nil
}

// publicCache разрешает CDN Vercel минуту отдавать ответ самому и ещё минуту — пока обновляет его;
// браузер каждый раз переспрашивает. Правки из админки видны не позже чем через две минуты.
const publicCache = "public, max-age=0, s-maxage=60, stale-while-revalidate=60"

// okCached отвечает публичными данными с ETag. Только для ответов, одинаковых для всех: они кэшируются в CDN.
func okCached(w http.ResponseWriter, r *http.Request, v any) error {
	body, err := json.Marshal(v)
	if err != nil {
		return err
	}
	sum := sha256.Sum256(body)
	// Слабый ETag подходит и сжатому, и несжатому ответу.
	etag := `W/"` + hex.EncodeToString(sum[:12]) + `"`
	h := w.Header()
	h.Set("ETag", etag)
	h.Set("Cache-Control", publicCache)
	for _, tag := range strings.Split(r.Header.Get("If-None-Match"), ",") {
		if strings.TrimPrefix(strings.TrimSpace(tag), "W/") == strings.TrimPrefix(etag, "W/") {
			h.Add("Vary", "Accept-Encoding")
			w.WriteHeader(http.StatusNotModified)
			return nil
		}
	}
	writeBody(w, r, http.StatusOK, body)
	return nil
}

func writeBody(w http.ResponseWriter, r *http.Request, status int, body []byte) {
	h := w.Header()
	h.Set("Content-Type", "application/json; charset=utf-8")
	h.Add("Vary", "Accept-Encoding")
	if len(body) >= gzipMin && acceptsGzip(r) {
		body = gzipBytes(body)
		h.Set("Content-Encoding", "gzip")
	}
	h.Set("Content-Length", strconv.Itoa(len(body)))
	w.WriteHeader(status)
	w.Write(body) // клиент мог отключиться, это не ошибка сервера
}

func readJSON(w http.ResponseWriter, r *http.Request, limit int64, v any) error {
	body, err := io.ReadAll(http.MaxBytesReader(w, r.Body, limit))
	if err != nil {
		var tooBig *http.MaxBytesError
		if errors.As(err, &tooBig) {
			return &apiError{http.StatusRequestEntityTooLarge, "too_large", "Слишком большой запрос"}
		}
		return &apiError{http.StatusBadRequest, "bad_request", "Не удалось прочитать запрос"}
	}
	if t := bytes.TrimSpace(body); len(t) == 0 || t[0] != '{' || json.Unmarshal(body, v) != nil {
		return &apiError{http.StatusBadRequest, "bad_json", "Неверный формат JSON"}
	}
	if hasNUL(body) {
		return invalid("Нулевые символы в тексте не поддерживаются")
	}
	return nil
}

// hasNUL ищет escape \u0000 в корректном JSON: PostgreSQL не хранит такой символ.
// Экранированный обратный слеш (\\u0000) — обычный текст.
func hasNUL(b []byte) bool {
	for i := 0; i+1 < len(b); i++ {
		if b[i] == '\\' {
			if bytes.HasPrefix(b[i+1:], []byte("u0000")) {
				return true
			}
			i++
		}
	}
	return false
}
