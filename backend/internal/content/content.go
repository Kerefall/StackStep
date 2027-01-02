// Package content описывает курс, проверяет его и читает из файлов.
package content

import (
	"bytes"
	"encoding/json"
	"fmt"
	"regexp"
	"slices"
	"strings"
	"unicode/utf8"
)

const (
	MaxSteps    = 100
	MaxStepData = 512 << 10
	maxOptions  = 20
	maxTests    = 100
	maxHints    = 20
)

type Course struct {
	Slug        string
	Title       string
	Description string
	Language    string
	Level       string
	Modules     []Module
}

type Module struct {
	Slug    string
	Title   string
	Lessons []Lesson
}

type Lesson struct {
	Slug    string
	Title   string
	Summary string
	Minutes int
	Steps   []Step
}

type Step struct {
	Key   string          `json:"key"`
	Type  string          `json:"type"`
	Title string          `json:"title"`
	Data  json.RawMessage `json:"data"`
}

type theoryData struct {
	Markdown string `json:"markdown"`
}

type quizData struct {
	Question string       `json:"question"`
	Multiple bool         `json:"multiple"`
	Options  []quizOption `json:"options"`
}

type quizOption struct {
	Text        string `json:"text"`
	Correct     bool   `json:"correct"`
	Explanation string `json:"explanation"`
}

type codeData struct {
	Statement string          `json:"statement"`
	Language  string          `json:"language"`
	Starter   string          `json:"starter"`
	Solution  string          `json:"solution"`
	Hints     []string        `json:"hints"`
	Check     json.RawMessage `json:"check"`
}

type stdoutCheck struct {
	Kind  string       `json:"kind"`
	Tests []stdoutTest `json:"tests"`
}

type stdoutTest struct {
	Name     string  `json:"name"`
	Stdin    *string `json:"stdin,omitempty"`
	Expected *string `json:"expected"`
}

type harnessCheck struct {
	Kind string `json:"kind"`
	Code string `json:"code"`
}

type sqlCheck struct {
	Kind    string  `json:"kind"`
	Setup   *string `json:"setup"`
	Ordered bool    `json:"ordered"`
	Verify  string  `json:"verify,omitempty"`
}

type gitCheck struct {
	Kind   string           `json:"kind"`
	Setup  *string          `json:"setup"`
	Verify []map[string]any `json:"verify"`
}

// checkKinds — языки курсов и допустимые для них check.kind.
var checkKinds = map[string][]string{
	"go":     {"stdout", "harness"},
	"js":     {"stdout", "harness"},
	"python": {"stdout", "harness"},
	"csharp": {"stdout", "harness"},
	"react":  {"harness"},
	"sql":    {"sql"},
	"git":    {"git"},
}

// Error — ошибка в данных, её текст можно показывать пользователю.
type Error string

func (e Error) Error() string { return string(e) }

func errf(format string, args ...any) error { return Error(fmt.Sprintf(format, args...)) }

var slugRe = regexp.MustCompile(`^[a-z0-9]+(-[a-z0-9]+)*$`)

func ValidSlug(s string) bool { return len(s) <= 80 && slugRe.MatchString(s) }

func CheckSlug(s string) error {
	if !ValidSlug(s) {
		return errf("slug должен состоять из строчных латинских букв, цифр и одиночных дефисов (до 80 символов)")
	}
	return nil
}

// CheckText проверяет длину в символах; required запрещает пустую строку.
func CheckText(field, s string, max int, required bool) error {
	if required && strings.TrimSpace(s) == "" {
		return errf("поле %s не должно быть пустым", field)
	}
	if utf8.RuneCountInString(s) > max {
		return errf("поле %s длиннее %d символов", field, max)
	}
	return nil
}

func CheckLanguage(s string) error {
	if checkKinds[s] == nil {
		return errf("language должен быть go, js, sql, git, python, react или csharp")
	}
	return nil
}

func CheckMinutes(n int) error {
	if n < 1 || n > 600 {
		return errf("minutes должно быть от 1 до 600")
	}
	return nil
}

func CheckCourseMeta(slug, title, description, language, level string) error {
	return firstErr(
		CheckSlug(slug),
		CheckText("title", title, 200, true),
		CheckText("description", description, 5000, false),
		CheckLanguage(language),
		CheckText("level", level, 100, false),
	)
}

func CheckModuleMeta(slug, title string) error {
	return firstErr(CheckSlug(slug), CheckText("title", title, 200, true))
}

// reservedLessons — страницы курса, которые стоят на месте адреса урока.
var reservedLessons = map[string]bool{"summary": true, "review": true, "exam": true}

func checkLessonSlug(slug string) error {
	if reservedLessons[slug] {
		return errf("slug %q занят страницей курса", slug)
	}
	return CheckSlug(slug)
}

func CheckLessonMeta(slug, title, summary string, minutes int) error {
	return firstErr(
		checkLessonSlug(slug),
		CheckText("title", title, 200, true),
		CheckText("summary", summary, 1000, false),
		CheckMinutes(minutes),
	)
}

func firstErr(errs ...error) error {
	for _, err := range errs {
		if err != nil {
			return err
		}
	}
	return nil
}

// NormalizeSteps проверяет шаги урока и приводит data к каноничному виду.
func NormalizeSteps(language string, steps []Step) ([]Step, error) {
	if len(steps) > MaxSteps {
		return nil, errf("в уроке не может быть больше %d шагов", MaxSteps)
	}
	out := make([]Step, len(steps))
	seen := make(map[string]bool, len(steps))
	for i, s := range steps {
		if !ValidSlug(s.Key) {
			return nil, errf("шаг %d: key должен состоять из строчных латинских букв, цифр и дефисов", i+1)
		}
		if seen[s.Key] {
			return nil, errf("шаг %q: key повторяется", s.Key)
		}
		seen[s.Key] = true
		if err := CheckText("title", s.Title, 200, true); err != nil {
			return nil, errf("шаг %q: %v", s.Key, err)
		}
		data, err := normalizeData(language, s.Type, s.Data)
		if err != nil {
			return nil, errf("шаг %q: %v", s.Key, err)
		}
		if len(data) > MaxStepData {
			return nil, errf("шаг %q: данные больше %d КБ", s.Key, MaxStepData>>10)
		}
		s.Data = data
		out[i] = s
	}
	return out, nil
}

func normalizeData(language, typ string, raw json.RawMessage) (json.RawMessage, error) {
	switch typ {
	case "theory":
		var d theoryData
		if err := decode("data", raw, &d); err != nil {
			return nil, err
		}
		if strings.TrimSpace(d.Markdown) == "" {
			return nil, errf("пустой markdown")
		}
		return marshal(d)
	case "quiz":
		return normalizeQuiz(raw)
	case "code":
		return normalizeCode(language, raw)
	default:
		return nil, errf("неизвестный тип %q", typ)
	}
}

func normalizeQuiz(raw json.RawMessage) (json.RawMessage, error) {
	var d quizData
	if err := decode("data", raw, &d); err != nil {
		return nil, err
	}
	if strings.TrimSpace(d.Question) == "" {
		return nil, errf("пустой question")
	}
	if len(d.Options) < 2 || len(d.Options) > maxOptions {
		return nil, errf("нужно от 2 до %d вариантов ответа", maxOptions)
	}
	correct := 0
	for i, o := range d.Options {
		if strings.TrimSpace(o.Text) == "" {
			return nil, errf("вариант %d: пустой text", i+1)
		}
		if o.Correct {
			correct++
		}
	}
	if correct == 0 {
		return nil, errf("нет правильного варианта")
	}
	if !d.Multiple && correct != 1 {
		return nil, errf("при multiple=false нужен ровно один правильный вариант")
	}
	return marshal(d)
}

func normalizeCode(language string, raw json.RawMessage) (json.RawMessage, error) {
	var d codeData
	if err := decode("data", raw, &d); err != nil {
		return nil, err
	}
	if strings.TrimSpace(d.Statement) == "" {
		return nil, errf("пустой statement")
	}
	if d.Language != "" && d.Language != language {
		return nil, errf("language шага (%s) не совпадает с языком курса (%s)", d.Language, language)
	}
	d.Language = language
	if len(d.Hints) > maxHints {
		return nil, errf("больше %d подсказок", maxHints)
	}
	if d.Hints == nil {
		d.Hints = []string{}
	}
	check, err := normalizeCheck(language, d.Check)
	if err != nil {
		return nil, err
	}
	d.Check = check
	return marshal(d)
}

func normalizeCheck(language string, raw json.RawMessage) (json.RawMessage, error) {
	var head struct {
		Kind string `json:"kind"`
	}
	if err := decode("check", raw, &head); err != nil {
		return nil, err
	}
	if !slices.Contains(checkKinds[language], head.Kind) {
		return nil, errf("check.kind=%q не подходит для языка %s", head.Kind, language)
	}
	switch head.Kind {
	case "stdout":
		var c stdoutCheck
		if err := decode("check", raw, &c); err != nil {
			return nil, err
		}
		if len(c.Tests) == 0 || len(c.Tests) > maxTests {
			return nil, errf("нужно от 1 до %d тестов", maxTests)
		}
		for i := range c.Tests {
			t := &c.Tests[i]
			if strings.TrimSpace(t.Name) == "" || t.Expected == nil {
				return nil, errf("тест %d: нужны name и expected", i+1)
			}
			if language == "js" {
				t.Stdin = nil
			} else if t.Stdin == nil {
				t.Stdin = new(string)
			}
		}
		return marshal(c)
	case "harness":
		var c harnessCheck
		if err := decode("check", raw, &c); err != nil {
			return nil, err
		}
		if strings.TrimSpace(c.Code) == "" {
			return nil, errf("пустой check.code")
		}
		return marshal(c)
	case "git":
		var c gitCheck
		if err := decode("check", raw, &c); err != nil {
			return nil, err
		}
		if c.Setup == nil || len(c.Verify) == 0 {
			return nil, errf("нужны check.setup и непустой массив check.verify")
		}
		for i, v := range c.Verify {
			if len(v) == 0 {
				return nil, errf("условие %d в check.verify должно быть непустым объектом", i+1)
			}
		}
		return marshal(c)
	default:
		var c sqlCheck
		if err := decode("check", raw, &c); err != nil {
			return nil, err
		}
		if c.Setup == nil {
			return nil, errf("нет check.setup")
		}
		return marshal(c)
	}
}

func decode(name string, raw json.RawMessage, v any) error {
	if t := bytes.TrimSpace(raw); len(t) == 0 || t[0] != '{' {
		return errf("%s должен быть объектом", name)
	}
	if err := json.Unmarshal(raw, v); err != nil {
		return errf("%s: неверный формат полей", name)
	}
	return nil
}

func marshal(v any) (json.RawMessage, error) {
	var b bytes.Buffer
	enc := json.NewEncoder(&b)
	enc.SetEscapeHTML(false)
	if err := enc.Encode(v); err != nil {
		return nil, err
	}
	return bytes.TrimSpace(b.Bytes()), nil
}
