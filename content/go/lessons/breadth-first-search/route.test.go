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
	g := map[string][]string{"А": {"Б", "Д"}, "Б": {"А", "В"}, "В": {"Б", "Г"}, "Г": {"В", "Д"}, "Д": {"А", "Г"}, "Я": {}}
	ssTest("Короткая сторона кольца", func(t *ssT) { t.eq("route(А, Г)", route(g, "А", "Г"), []string{"А", "Д", "Г"}) })
	ssTest("Соседи", func(t *ssT) { t.eq("route(В, Б)", route(g, "В", "Б"), []string{"В", "Б"}) })
	ssTest("Та же станция", func(t *ssT) { t.eq("route(А, А)", route(g, "А", "А"), []string{"А"}) })
	ssTest("Пути нет", func(t *ssT) { t.eq("route(А, Я)", route(g, "А", "Я"), []string{}) })
}
