package main

import (
	"fmt"
	"reflect"
	"strings"
)

type ssT struct{ msg string }

func (t *ssT) ok(cond bool, msg string) {
	if !cond && t.msg == "" {
		t.msg = msg
	}
}

func (t *ssT) eq(what string, got, want any) {
	if reflect.DeepEqual(got, want) {
		return
	}
	a, b := reflect.ValueOf(got), reflect.ValueOf(want)
	if a.IsValid() && b.IsValid() && a.Type() == b.Type() && (a.Kind() == reflect.Slice || a.Kind() == reflect.Map) && a.Len() == 0 && b.Len() == 0 {
		return
	}
	t.ok(false, what+": получено "+ssShow(got)+", ожидалось "+ssShow(want))
}

func ssShow(v any) string {
	switch v.(type) {
	case string, []string:
		return fmt.Sprintf("%q", v)
	}
	return fmt.Sprintf("%+v", v)
}

func ssTest(name string, f func(t *ssT)) {
	t := &ssT{}
	func() {
		defer func() {
			if r := recover(); r != nil {
				t.ok(false, fmt.Sprintf("паника: %v", r))
			}
		}()
		f(t)
	}()
	if t.msg != "" {
		fmt.Printf("##FAIL %s: %s\n", name, strings.ReplaceAll(t.msg, "\n", " "))
		return
	}
	fmt.Printf("##PASS %s\n", name)
}

func main() {
	crew := func() []string { return []string{"Аня", "Боря", "Вера", "Глеб"} }
	ssTest("Сдвиг на один", func(t *ssT) {
		t.eq("rotate(..., 1)", rotate(crew(), 1), []string{"Боря", "Вера", "Глеб", "Аня"})
	})
	ssTest("Сдвиг больше длины", func(t *ssT) {
		t.eq("rotate(..., 6)", rotate(crew(), 6), []string{"Вера", "Глеб", "Аня", "Боря"})
	})
	ssTest("Пустой график", func(t *ssT) { t.eq("rotate(nil, 3)", rotate(nil, 3), []string{}) })
	ssTest("Результат независим", func(t *ssT) {
		for _, k := range []int{0, 2, 4} {
			in := crew()
			out := rotate(in, k)
			if len(out) > 0 {
				out[0] = "Чужой"
			}
			t.eq("исходный срез после изменения результата", in, crew())
		}
	})
	ssTest("Соседние данные целы", func(t *ssT) {
		base := crew()
		rotate(base[:2], 1)
		t.eq("срез", base, crew())
	})
}
