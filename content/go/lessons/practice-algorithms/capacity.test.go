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
	ssTest("Пять дней", func(t *ssT) { t.eq("1..10, 5 дней", minCapacity([]int{1, 2, 3, 4, 5, 6, 7, 8, 9, 10}, 5), 15) })
	ssTest("Порядок нельзя менять", func(t *ssT) { t.eq("[3 2 2 4 1 4], 3 дня", minCapacity([]int{3, 2, 2, 4, 1, 4}, 3), 6) })
	ssTest("Один день", func(t *ssT) { t.eq("[2 3], 1 день", minCapacity([]int{2, 3}, 1), 5) })
	ssTest("Дней больше коробок", func(t *ssT) { t.eq("[7 2], 10 дней", minCapacity([]int{7, 2}, 10), 7) })
	ssTest("Тяжёлые коробки", func(t *ssT) {
		w := make([]int, 10000)
		for i := range w {
			w[i] = 1000000
		}
		t.eq("10000 коробок, 100 дней", minCapacity(w, 100), 100000000)
	})
}
