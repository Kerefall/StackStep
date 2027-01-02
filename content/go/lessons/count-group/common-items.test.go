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
	ssTest("Пример из условия", func(t *ssT) {
		t.eq("результат", common([]string{"кино", "спорт", "кино", "еда"}, []string{"еда", "кино"}), []string{"кино", "еда"})
	})
	ssTest("Повторы во втором списке", func(t *ssT) {
		t.eq("результат", common([]string{"a", "b"}, []string{"b", "b"}), []string{"b"})
	})
	ssTest("Нет общих", func(t *ssT) { t.eq("результат", common([]string{"a"}, []string{"b"}), []string{}) })
	ssTest("Пустые списки", func(t *ssT) { t.eq("результат", common(nil, nil), []string{}) })
	ssTest("Большие списки", func(t *ssT) {
		n := 20000
		a, b := make([]string, n), make([]string, n)
		for i := range n {
			a[i] = fmt.Sprint("канал-", i)
			b[i] = fmt.Sprint("канал-", n-1-i)
		}
		t.eq("длина результата", len(common(a, b)), n)
	})
}
