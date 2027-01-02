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
	inc := func(x int) int { return x + 1 }
	dbl := func(x int) int { return x * 2 }
	ssTest("Порядок в compose", func(t *ssT) {
		t.eq("compose(inc, dbl)(5)", compose(inc, dbl)(5), 12)
		t.eq("compose(dbl, inc)(5)", compose(dbl, inc)(5), 11)
	})
	ssTest("Повторение", func(t *ssT) {
		t.eq("repeat(dbl, 3)(5)", repeat(dbl, 3)(5), 40)
		t.eq("repeat(inc, 1)(0)", repeat(inc, 1)(0), 1)
	})
	ssTest("Ноль повторений", func(t *ssT) { t.eq("repeat(dbl, 0)(7)", repeat(dbl, 0)(7), 7) })
	ssTest("Функцию можно вызвать несколько раз", func(t *ssT) {
		f := repeat(inc, 2)
		t.eq("первый вызов", f(1), 3)
		t.eq("второй вызов", f(1), 3)
	})
	ssTest("Вместе", func(t *ssT) { t.eq("repeat(compose(inc, dbl), 2)(1)", repeat(compose(inc, dbl), 2)(1), 10) })
}
