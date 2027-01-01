package store_test

import (
	"context"
	"encoding/json"
	"fmt"
	"testing"
	"time"

	"github.com/Kerefall/StackStep/backend/internal/content"
	"github.com/Kerefall/StackStep/backend/internal/store"
	"github.com/Kerefall/StackStep/backend/internal/testdb"
)

func TestMain(m *testing.M) { testdb.Main(m) }

var ctx = context.Background()

func theory(key, text string) content.Step {
	data, _ := json.Marshal(map[string]string{"markdown": text})
	return content.Step{Key: key, Type: "theory", Title: key, Data: data}
}

func lesson(slug string, steps ...content.Step) content.Lesson {
	return content.Lesson{Slug: slug, Title: slug, Minutes: 5, Steps: steps}
}

func course(modules ...content.Module) content.Course {
	return content.Course{Slug: "go", Title: "Go", Language: "go", Modules: modules}
}

func must[T any](t *testing.T) func(T, error) T {
	return func(v T, err error) T {
		t.Helper()
		if err != nil {
			t.Fatal(err)
		}
		return v
	}
}

func sync(t *testing.T, st *store.Store, c content.Course, want string) {
	t.Helper()
	if got := must[string](t)(st.SyncCourse(ctx, c)); got != want {
		t.Fatalf("результат %q, ожидался %q", got, want)
	}
}

func TestSyncKeepsIDs(t *testing.T) {
	st, db := testdb.New(t)
	sync(t, st, course(
		content.Module{Slug: "a", Title: "A", Lessons: []content.Lesson{lesson("x", theory("s1", "1"), theory("s2", "2")), lesson("gone", theory("s", "1"))}},
		content.Module{Slug: "b", Title: "B"}), "inserted")
	id := func(q string) (n int64) {
		t.Helper()
		if err := db.QueryRow(ctx, q).Scan(&n); err != nil {
			t.Fatal(err)
		}
		return n
	}
	const lessonQ, stepQ = `SELECT id FROM lessons WHERE slug='x'`, `SELECT id FROM steps WHERE key='s2'`
	lessonID, stepID := id(lessonQ), id(stepQ)

	// Урок переехал в другой модуль, прежний модуль, урок gone и шаг s1 исчезли.
	updated := course(content.Module{Slug: "b", Title: "B2", Lessons: []content.Lesson{lesson("x", theory("s2", "новое"), theory("s3", "3"))}})
	sync(t, st, updated, "updated")
	sync(t, st, updated, "unchanged")
	if id(lessonQ) != lessonID || id(stepQ) != stepID {
		t.Error("id не сохранились")
	}
	if id(`SELECT count(*) FROM modules`) != 1 || id(`SELECT count(*) FROM lessons`) != 1 || id(`SELECT count(*) FROM steps`) != 2 {
		t.Error("лишнее не удалено")
	}
	v := must[*store.LessonView](t)(st.Lesson(ctx, "go", "x"))
	if len(v.Lesson.Steps) != 2 || v.Lesson.Steps[0].Key != "s2" || v.Module.Title != "B2" {
		t.Errorf("урок: %+v", v)
	}
}

func TestEditedAndDeletedCourses(t *testing.T) {
	st, _ := testdb.New(t)
	v1 := course(content.Module{Slug: "a", Title: "A", Lessons: []content.Lesson{lesson("x", theory("s", "1"))}})
	v2 := v1
	v2.Title = "Go 2"
	sync(t, st, v1, "inserted")
	id := must[[]store.AdminCourse](t)(st.AdminCourses(ctx))[0].ID

	renamed := "golang"
	must[*store.AdminCourseFull](t)(st.UpdateCourse(ctx, id, store.CoursePatch{Slug: &renamed}))
	sync(t, st, v2, "edited")

	// edited=false возвращает курс под управление файлов.
	no := false
	must[*store.AdminCourseFull](t)(st.UpdateCourse(ctx, id, store.CoursePatch{Edited: &no}))
	sync(t, st, v2, "updated")
	if c := must[[]store.AdminCourse](t)(st.AdminCourses(ctx)); len(c) != 1 || c[0].Slug != "go" || c[0].Title != "Go 2" || c[0].ID != id {
		t.Fatalf("курсы: %+v", c)
	}

	if err := st.DeleteCourse(ctx, id); err != nil {
		t.Fatal(err)
	}
	sync(t, st, v1, "deleted")
	must[*store.AdminCourseFull](t)(st.CreateCourse(ctx, "go", "Свой", "", "go", ""))
	sync(t, st, v1, "deleted")
}

func TestSlugTakenByAdminCourse(t *testing.T) {
	st, _ := testdb.New(t)
	must[*store.AdminCourseFull](t)(st.CreateCourse(ctx, "go", "Свой", "", "go", ""))
	sync(t, st, course(), "slug_taken")
}

func TestLargeCourse(t *testing.T) {
	st, _ := testdb.New(t)
	var m content.Module
	m.Slug, m.Title = "m", "M"
	for i := range 170 {
		l := lesson(fmt.Sprintf("l%d", i))
		for k := range 5 {
			l.Steps = append(l.Steps, theory(fmt.Sprintf("s%d", k), fmt.Sprintf("текст %d", i)))
		}
		m.Lessons = append(m.Lessons, l)
	}
	start := time.Now()
	sync(t, st, course(m), "inserted")
	t.Logf("850 шагов за %v", time.Since(start))
	o := must[*store.CourseOutline](t)(st.CourseOutline(ctx, "go"))
	if o.LessonCount != 170 || o.StepCount != 850 || o.Modules[0].Lessons[169].Slug != "l169" || len(o.Modules[0].Lessons[169].Steps) != 5 {
		t.Fatalf("неверная структура: %d %d", o.LessonCount, o.StepCount)
	}
}

func TestSyncDirSkipsBroken(t *testing.T) {
	st, _ := testdb.New(t)
	st.SyncDir(ctx, "../content/testdata")
	st.SyncDir(ctx, "../content/testdata")
	st.SyncDir(ctx, "нет такого каталога")
	if c := must[[]store.CourseSummary](t)(st.ListCourses(ctx)); len(c) != 2 {
		t.Fatalf("курсы: %+v", c)
	}
}

func TestMigrateTwiceInParallel(t *testing.T) {
	st, _ := testdb.New(t)
	errs := make(chan error, 2)
	for range 2 {
		go func() { errs <- st.Migrate(ctx) }()
	}
	for range 2 {
		if err := <-errs; err != nil {
			t.Fatal(err)
		}
	}
}

func TestEnsureAdmin(t *testing.T) {
	st, _ := testdb.New(t)
	ensure := func(hash string) string {
		return must[string](t)(st.EnsureAdmin(ctx, "a@b.ru", func() (string, error) { return hash, nil }))
	}
	u := must[store.User](t)(st.CreateUser(ctx, "a@b.ru", "Чужой", "old"))
	if err := st.CreateSession(ctx, u.ID, "token", "", time.Hour); err != nil {
		t.Fatal(err)
	}
	if got := ensure("new"); got != "promoted" {
		t.Fatalf("действие %q", got)
	}
	if _, err := st.UserBySession(ctx, "token"); err != store.ErrNotFound {
		t.Error("старая сессия жива")
	}
	if got := ensure("other"); got != "" {
		t.Fatalf("действие %q", got)
	}
	u, hash, err := st.UserByEmail(ctx, "a@b.ru")
	if err != nil || hash != "new" || u.Role != "admin" {
		t.Errorf("админ: %+v %q %v", u, hash, err)
	}
}
