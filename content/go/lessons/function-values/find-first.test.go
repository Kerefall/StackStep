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
	ssTest("Первое чётное", func(t *ssT) { t.eq("результат", firstMatch(3, 10, func(n int) bool { return n%2 == 0 }), 4) })
	ssTest("Границы входят", func(t *ssT) {
		t.eq("левая", firstMatch(5, 9, func(n int) bool { return n == 5 }), 5)
		t.eq("правая", firstMatch(5, 9, func(n int) bool { return n == 9 }), 9)
	})
	ssTest("Ничего не нашлось", func(t *ssT) { t.eq("результат", firstMatch(1, 5, func(n int) bool { return n > 100 }), -1) })
	ssTest("Пустой диапазон", func(t *ssT) { t.eq("результат", firstMatch(5, 4, func(n int) bool { return true }), -1) })
}
