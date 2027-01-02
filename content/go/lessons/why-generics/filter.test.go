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
	ssTest("Числа", func(t *ssT) {
		t.eq("чётные", filter([]int{1, 2, 3, 4}, func(n int) bool { return n%2 == 0 }), []int{2, 4})
	})
	ssTest("Строки", func(t *ssT) {
		t.eq("непустые", filter([]string{"", "a", ""}, func(s string) bool { return s != "" }), []string{"a"})
	})
	ssTest("Ничего не подошло", func(t *ssT) { t.eq("результат", len(filter([]int{1}, func(int) bool { return false })), 0) })
	ssTest("Исходный срез цел", func(t *ssT) {
		in := []int{5, 6, 7}
		filter(in, func(n int) bool { return n > 5 })
		t.eq("срез", in, []int{5, 6, 7})
	})
}
