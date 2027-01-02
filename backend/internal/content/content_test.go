package content

import (
	"encoding/json"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestLoadDir(t *testing.T) {
	courses, errs := LoadDir("testdata")
	if len(courses) != 2 || courses[0].Slug != "git" || courses[1].Slug != "sample" {
		t.Fatalf("курсы: %+v", courses)
	}
	if len(errs) != 2 || !strings.Contains(errs[0].Error(), "broken") || !strings.Contains(errs[1].Error(), "вне папки курса") {
		t.Fatalf("ошибки: %v", errs)
	}
	task := string(courses[1].Modules[1].Lessons[0].Steps[0].Data)
	for _, want := range []string{"CREATE TABLE t", `"ordered":true`, `"language":"sql"`, "Выберите всё", "Подсказка"} {
		if !strings.Contains(task, want) {
			t.Errorf("в data нет %q: %s", want, task)
		}
	}
	git := string(courses[0].Modules[0].Lessons[0].Steps[0].Data)
	for _, want := range []string{`"setup":"git init\n"`, `"verify":[{"count":1,"type":"commits"}]`, `"hints":[]`} {
		if !strings.Contains(git, want) {
			t.Errorf("в data нет %q: %s", want, git)
		}
	}
}

func TestSymlinkEscape(t *testing.T) {
	dir := t.TempDir()
	secret := filepath.Join(dir, "secret")
	lesson := filepath.Join(dir, "c", "lessons", "one")
	check(t, os.MkdirAll(lesson, 0o755))
	check(t, os.WriteFile(secret, []byte("секрет"), 0o644))
	check(t, os.Symlink(secret, filepath.Join(lesson, "a.md")))
	check(t, os.WriteFile(filepath.Join(dir, "c", "course.json"),
		[]byte(`{"slug":"c","title":"C","language":"go","modules":[{"slug":"m","title":"M","lessons":["one"]}]}`), 0o644))
	check(t, os.WriteFile(filepath.Join(lesson, "lesson.json"),
		[]byte(`{"title":"L","minutes":1,"steps":[{"key":"a","type":"theory","title":"A","file":"a.md"}]}`), 0o644))
	if courses, errs := LoadDir(dir); len(courses) != 0 || len(errs) != 1 {
		t.Fatalf("ссылка наружу прочитана: %v %v", courses, errs)
	}
}

func check(t *testing.T, err error) {
	t.Helper()
	if err != nil {
		t.Fatal(err)
	}
}

func TestNormalizeSteps(t *testing.T) {
	code := func(c string) string { return `{"statement":"s","starter":"","solution":"","check":` + c + `}` }
	stdout := `{"kind":"stdout","tests":[{"name":"n","expected":"1"}]}`
	harness := `{"kind":"harness","code":"x"}`
	cases := []struct {
		name, lang, typ, data string
		ok                    bool
	}{
		{"theory", "go", "theory", `{"markdown":"x"}`, true},
		{"пустая теория", "go", "theory", `{"markdown":" "}`, false},
		{"не объект", "go", "theory", `[]`, false},
		{"нет data", "go", "theory", ``, false},
		{"неизвестный тип", "go", "video", `{}`, false},
		{"два верных без multiple", "go", "quiz", `{"question":"q","options":[{"text":"a","correct":true},{"text":"b","correct":true}]}`, false},
		{"два верных", "go", "quiz", `{"question":"q","multiple":true,"options":[{"text":"a","correct":true},{"text":"b","correct":true}]}`, true},
		{"go stdout", "go", "code", code(stdout), true},
		{"python stdout", "python", "code", code(stdout), true},
		{"csharp harness", "csharp", "code", code(harness), true},
		{"react harness", "react", "code", code(harness), true},
		{"react stdout", "react", "code", code(stdout), false},
		{"sql harness", "sql", "code", code(harness), false},
		{"go sql", "go", "code", code(`{"kind":"sql","setup":""}`), false},
		{"sql без setup", "sql", "code", code(`{"kind":"sql"}`), false},
		{"git", "git", "code", code(`{"kind":"git","setup":"","verify":[{"a":1}]}`), true},
		{"git без условий", "git", "code", code(`{"kind":"git","setup":"","verify":[]}`), false},
		{"git verify строкой", "git", "code", code(`{"kind":"git","setup":"","verify":"x"}`), false},
		{"тест без expected", "go", "code", code(`{"kind":"stdout","tests":[{"name":"n"}]}`), false},
		{"чужой язык", "go", "code", `{"statement":"s","language":"js","check":` + harness + `}`, false},
	}
	for _, c := range cases {
		_, err := NormalizeSteps(c.lang, []Step{{Key: "k", Type: c.typ, Title: "T", Data: json.RawMessage(c.data)}})
		if (err == nil) != c.ok {
			t.Errorf("%s: %v", c.name, err)
		}
	}
	s := Step{Key: "k", Type: "theory", Title: "T", Data: json.RawMessage(`{"markdown":"x"}`)}
	if _, err := NormalizeSteps("go", []Step{s, s}); err == nil {
		t.Error("повторный key принят")
	}
}

func TestReservedLessonSlugs(t *testing.T) {
	for slug, ok := range map[string]bool{"summary": false, "review": false, "exam": false, "exam-tips": true} {
		if err := CheckLessonMeta(slug, "Урок", "", 5); (err == nil) != ok {
			t.Errorf("%s: %v", slug, err)
		}
	}
}
