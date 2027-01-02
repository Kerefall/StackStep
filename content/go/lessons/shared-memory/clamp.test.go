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
		s := []int{3, 12, 7}
		clamp(s, 10)
		t.eq("срез", s, []int{3, 10, 7})
	})
	ssTest("Менять нечего", func(t *ssT) {
		s := []int{1, 10}
		clamp(s, 10)
		t.eq("срез", s, []int{1, 10})
	})
	ssTest("Отрицательный предел", func(t *ssT) {
		s := []int{0, -5}
		clamp(s, -2)
		t.eq("срез", s, []int{-2, -5})
	})
	ssTest("Пустой срез", func(t *ssT) { clamp(nil, 1) })
}
