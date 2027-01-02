package content

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"os"
	"path"
	"path/filepath"
	"strings"
)

const maxFile = 1 << 20

type courseFile struct {
	Slug        string `json:"slug"`
	Title       string `json:"title"`
	Description string `json:"description"`
	Language    string `json:"language"`
	Level       string `json:"level"`
	Modules     []struct {
		Slug    string   `json:"slug"`
		Title   string   `json:"title"`
		Lessons []string `json:"lessons"`
	} `json:"modules"`
}

type lessonFile struct {
	Title   string     `json:"title"`
	Summary string     `json:"summary"`
	Minutes int        `json:"minutes"`
	Steps   []stepFile `json:"steps"`
}

type stepFile struct {
	Key   string `json:"key"`
	Type  string `json:"type"`
	Title string `json:"title"`
	File  string `json:"file"`

	Question string       `json:"question"`
	Multiple bool         `json:"multiple"`
	Options  []quizOption `json:"options"`

	Starter  string   `json:"starter"`
	Solution string   `json:"solution"`
	Hints    []string `json:"hints"`
	Check    *struct {
		Kind    string       `json:"kind"`
		Tests   []stdoutTest `json:"tests"`
		File    string       `json:"file"`
		Setup   string       `json:"setup"`
		Ordered bool         `json:"ordered"`
		Verify  string       `json:"verify"`
	} `json:"check"`
}

// LoadDir читает все курсы каталога. Сломанный курс попадает в ошибки и не мешает остальным.
func LoadDir(dir string) ([]Course, []error) {
	entries, err := os.ReadDir(dir)
	if err != nil {
		return nil, []error{err}
	}
	var courses []Course
	var errs []error
	seen := map[string]string{}
	for _, e := range entries {
		base := filepath.Join(dir, e.Name())
		if _, err := os.Stat(filepath.Join(base, "course.json")); err != nil {
			continue
		}
		c, err := loadCourse(base)
		if err == nil && seen[c.Slug] != "" {
			err = fmt.Errorf("slug %q уже занят каталогом %s", c.Slug, seen[c.Slug])
		}
		if err != nil {
			errs = append(errs, fmt.Errorf("курс %s: %w", e.Name(), err))
			continue
		}
		seen[c.Slug] = e.Name()
		courses = append(courses, c)
	}
	return courses, errs
}

func loadCourse(dir string) (Course, error) {
	var c Course
	// os.Root не даёт выйти из каталога курса ни через "..", ни через символические ссылки.
	root, err := os.OpenRoot(dir)
	if err != nil {
		return c, err
	}
	defer root.Close()

	var f courseFile
	if err := readJSON(root, "course.json", &f); err != nil {
		return c, err
	}
	if err := CheckCourseMeta(f.Slug, f.Title, f.Description, f.Language, f.Level); err != nil {
		return c, err
	}
	c = Course{Slug: f.Slug, Title: f.Title, Description: f.Description, Language: f.Language, Level: f.Level}
	modules, lessons := map[string]bool{}, map[string]bool{}
	for _, m := range f.Modules {
		if err := CheckModuleMeta(m.Slug, m.Title); err != nil {
			return c, fmt.Errorf("модуль %q: %w", m.Slug, err)
		}
		if modules[m.Slug] {
			return c, fmt.Errorf("модуль %q повторяется", m.Slug)
		}
		modules[m.Slug] = true
		mod := Module{Slug: m.Slug, Title: m.Title}
		for _, slug := range m.Lessons {
			if checkLessonSlug(slug) != nil || lessons[slug] {
				return c, fmt.Errorf("плохой или повторный урок %q", slug)
			}
			lessons[slug] = true
			l, err := loadLesson(root, f.Language, slug)
			if err != nil {
				return c, fmt.Errorf("урок %s: %w", slug, err)
			}
			mod.Lessons = append(mod.Lessons, l)
		}
		c.Modules = append(c.Modules, mod)
	}
	if len(lessons) == 0 {
		return c, errors.New("в курсе нет уроков")
	}
	return c, nil
}

func loadLesson(root *os.Root, language, slug string) (Lesson, error) {
	dir := path.Join("lessons", slug)
	var f lessonFile
	if err := readJSON(root, path.Join(dir, "lesson.json"), &f); err != nil {
		return Lesson{}, err
	}
	if err := CheckLessonMeta(slug, f.Title, f.Summary, f.Minutes); err != nil {
		return Lesson{}, err
	}
	if len(f.Steps) == 0 {
		return Lesson{}, errors.New("нет шагов")
	}
	steps := make([]Step, 0, len(f.Steps))
	for _, s := range f.Steps {
		data, err := inlineFiles(root, dir, language, s)
		if err != nil {
			return Lesson{}, fmt.Errorf("шаг %q: %w", s.Key, err)
		}
		steps = append(steps, Step{Key: s.Key, Type: s.Type, Title: s.Title, Data: data})
	}
	steps, err := NormalizeSteps(language, steps)
	if err != nil {
		return Lesson{}, err
	}
	return Lesson{Slug: slug, Title: f.Title, Summary: f.Summary, Minutes: f.Minutes, Steps: steps}, nil
}

func inlineFiles(root *os.Root, dir, language string, s stepFile) (json.RawMessage, error) {
	var err error
	read := func(name string) string {
		if err != nil {
			return ""
		}
		var text string
		text, err = readRef(root, dir, name)
		return text
	}
	var data any
	switch s.Type {
	case "theory":
		data = theoryData{Markdown: read(s.File)}
	case "quiz":
		data = quizData{Question: s.Question, Multiple: s.Multiple, Options: s.Options}
	case "code":
		if s.Check == nil {
			return nil, errors.New("нет check")
		}
		var check any
		switch s.Check.Kind {
		case "stdout":
			check = stdoutCheck{Kind: "stdout", Tests: s.Check.Tests}
		case "harness":
			check = harnessCheck{Kind: "harness", Code: read(s.Check.File)}
		case "sql":
			setup := read(s.Check.Setup)
			check = sqlCheck{Kind: "sql", Setup: &setup, Ordered: s.Check.Ordered, Verify: s.Check.Verify}
		case "git":
			setup, verify := read(s.Check.Setup), read(s.Check.Verify)
			if err != nil {
				return nil, err
			}
			c := gitCheck{Kind: "git", Setup: &setup}
			if jerr := json.Unmarshal([]byte(verify), &c.Verify); jerr != nil {
				return nil, fmt.Errorf("%s: %w", s.Check.Verify, jerr)
			}
			check = c
		default:
			return nil, fmt.Errorf("неизвестный check.kind %q", s.Check.Kind)
		}
		raw, merr := marshal(check)
		if merr != nil {
			return nil, merr
		}
		data = codeData{Statement: read(s.File), Language: language, Starter: read(s.Starter),
			Solution: read(s.Solution), Hints: s.Hints, Check: raw}
	default:
		return nil, fmt.Errorf("неизвестный тип %q", s.Type)
	}
	if err != nil {
		return nil, err
	}
	return marshal(data)
}

// readRef читает файл по ссылке относительно папки урока, не выходя из папки курса.
func readRef(root *os.Root, dir, name string) (string, error) {
	if name == "" {
		return "", errors.New("не указан файл")
	}
	p := path.Join(dir, name)
	if path.IsAbs(name) || !filepath.IsLocal(filepath.FromSlash(p)) {
		return "", fmt.Errorf("файл %q вне папки курса", name)
	}
	b, err := readFile(root, p)
	return string(b), err
}

func readFile(root *os.Root, name string) ([]byte, error) {
	f, err := root.Open(name)
	if errors.Is(err, fs.ErrNotExist) {
		return nil, fmt.Errorf("нет файла %s", name)
	}
	if err != nil {
		return nil, err
	}
	defer f.Close()
	b, err := io.ReadAll(io.LimitReader(f, maxFile+1))
	if err != nil {
		return nil, err
	}
	if len(b) > maxFile {
		return nil, fmt.Errorf("файл %s больше 1 МБ", name)
	}
	if strings.ContainsRune(string(b), 0) {
		return nil, fmt.Errorf("файл %s содержит нулевой байт", name)
	}
	return b, nil
}

func readJSON(root *os.Root, name string, v any) error {
	b, err := readFile(root, name)
	if err != nil {
		return err
	}
	if err := json.Unmarshal(b, v); err != nil {
		return fmt.Errorf("%s: %w", name, err)
	}
	return nil
}

// Hash меняется при любом изменении содержимого курса.
func (c Course) Hash() (string, error) {
	b, err := json.Marshal(c)
	if err != nil {
		return "", err
	}
	sum := sha256.Sum256(b)
	return hex.EncodeToString(sum[:]), nil
}
