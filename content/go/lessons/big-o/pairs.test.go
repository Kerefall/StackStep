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
	ssTest("Две пары", func(t *ssT) { t.eq("countPairs", countPairs([]int{1, 4, 2, 3}, 5), 2) })
	ssTest("Повторы", func(t *ssT) { t.eq("countPairs", countPairs([]int{2, 2, 2}, 4), 3) })
	ssTest("Половина суммы одна", func(t *ssT) { t.eq("countPairs", countPairs([]int{5}, 10), 0) })
	ssTest("Пусто", func(t *ssT) { t.eq("countPairs(nil)", countPairs(nil, 0), 0) })
	ssTest("Двести тысяч единиц", func(t *ssT) {
		a := make([]int, 200000)
		for i := range a {
			a[i] = 1
		}
		t.eq("результат", countPairs(a, 2), 19999900000)
	})
}
