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
	ssTest("Повтор не рядом", func(t *ssT) { t.eq("hasDuplicate([3 1 3])", hasDuplicate([]int{3, 1, 3}), true) })
	ssTest("Все разные", func(t *ssT) { t.eq("hasDuplicate([1 2 3])", hasDuplicate([]int{1, 2, 3}), false) })
	ssTest("Пустой срез", func(t *ssT) { t.eq("hasDuplicate(nil)", hasDuplicate(nil), false) })
	ssTest("Один элемент", func(t *ssT) { t.eq("hasDuplicate([0])", hasDuplicate([]int{0}), false) })
	ssTest("Двести тысяч разных", func(t *ssT) {
		a := make([]int, 200000)
		for i := range a {
			a[i] = i
		}
		t.eq("результат", hasDuplicate(a), false)
	})
}
