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
	ssTest("Группы по длине", func(t *ssT) {
		got := groupBy([]string{"кот", "ёж", "пёс"}, func(s string) int { return len([]rune(s)) })
		t.eq("группы", got, map[int][]string{2: {"ёж"}, 3: {"кот", "пёс"}})
	})
	ssTest("Группы по признаку", func(t *ssT) {
		got := groupBy([]int{1, 2, 3}, func(n int) bool { return n > 1 })
		t.eq("группы", got, map[bool][]int{false: {1}, true: {2, 3}})
	})
	ssTest("Сумма", func(t *ssT) { t.eq("reduce", reduce([]int{1, 2, 3}, 10, func(a, n int) int { return a + n }), 16) })
	ssTest("Результат другого типа", func(t *ssT) {
		t.eq("reduce", reduce([]int{1, 2, 3}, "", func(a string, n int) string { return a + fmt.Sprint(n) }), "123")
	})
	ssTest("Пустой срез", func(t *ssT) {
		t.eq("reduce", reduce([]int{}, 7, func(a, n int) int { return 0 }), 7)
		t.eq("groupBy", groupBy([]int{}, func(n int) int { return n }), map[int][]int{})
	})
}
