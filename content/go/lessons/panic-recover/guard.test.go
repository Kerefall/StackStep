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
	ssTest("Обычный результат", func(t *ssT) {
		n, err := guard(func() int { return 42 })
		t.eq("результат", n, 42)
		t.ok(err == nil, "ошибки быть не должно")
	})
	ssTest("Паника со строкой", func(t *ssT) {
		n, err := guard(func() int { panic("всё пропало") })
		t.eq("результат", n, 0)
		t.eq("ошибка", fmt.Sprint(err), "паника: всё пропало")
	})
	ssTest("Паника среды выполнения", func(t *ssT) {
		zero := 0
		_, err := guard(func() int { return 1 / zero })
		t.eq("ошибка", fmt.Sprint(err), "паника: runtime error: integer divide by zero")
	})
}
