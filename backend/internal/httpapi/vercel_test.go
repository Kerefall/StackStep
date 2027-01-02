package httpapi

import (
	"encoding/json"
	"os"
	"testing"
)

// На Vercel страницы отдаёт CDN, и заголовки для них заданы в vercel.json. Они не должны разойтись с кодом.
func TestVercelHeadersMatch(t *testing.T) {
	raw, err := os.ReadFile("../../../vercel.json")
	if err != nil {
		t.Fatal(err)
	}
	var cfg struct {
		Services map[string]struct {
			Headers []struct {
				Source  string
				Headers []struct{ Key, Value string }
			}
		}
	}
	if err := json.Unmarshal(raw, &cfg); err != nil {
		t.Fatal(err)
	}
	got := map[string]string{}
	for _, rule := range cfg.Services["web"].Headers {
		for _, h := range rule.Headers {
			if h.Key == "Content-Security-Policy" {
				got[rule.Source] = h.Value
			}
		}
	}
	if got[`/((?!react-sandbox\.html).*)`] != csp || got["/react-sandbox.html"] != sandboxCSP {
		t.Fatal("CSP в vercel.json отличается от middleware.go")
	}
}
