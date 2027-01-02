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
	tag := func(name string) Middleware {
		return func(next Handler) Handler {
			return func(p string) string { return name + "(" + next(p) + ")" }
		}
	}
	base := func(p string) string { return p }
	ssTest("Порядок", func(t *ssT) { t.eq("ответ", chain(base, tag("a"), tag("b"))("x"), "a(b(x))") })
	ssTest("Без слоёв", func(t *ssT) { t.eq("ответ", chain(base)("x"), "x") })
	ssTest("Проверка пути", func(t *ssT) {
		calls := 0
		h := chain(func(p string) string { calls++; return "ok" }, onlyPrefix("/api"))
		t.eq("/api/users", h("/api/users"), "ok")
		t.eq("/admin", h("/admin"), "403")
		t.eq("вызовов обработчика", calls, 1)
	})
	ssTest("Внешний слой видит отказ", func(t *ssT) { t.eq("ответ", chain(base, tag("log"), onlyPrefix("/api"))("/x"), "log(403)") })
}
