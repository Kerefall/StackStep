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
		t.eq("результат", validReadings([]int{21, -999, 23, 500, 19}, -50, 60), []int{21, 23, 19})
	})
	ssTest("Границы входят", func(t *ssT) {
		t.eq("результат", validReadings([]int{0, 10, 11, -1}, 0, 10), []int{0, 10})
	})
	ssTest("Ничего не подошло", func(t *ssT) { t.eq("результат", validReadings([]int{100, 200}, 0, 10), []int{}) })
	ssTest("Пустой вход", func(t *ssT) { t.eq("результат", validReadings(nil, 0, 10), []int{}) })
	ssTest("Исходный срез не изменился", func(t *ssT) {
		in := []int{-999, 5, 700, 6}
		validReadings(in, 0, 10)
		t.eq("исходный срез", in, []int{-999, 5, 700, 6})
	})
}
