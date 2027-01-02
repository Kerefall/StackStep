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
	check := func(name string, bal, sum int, ok bool, a, b int) {
		ssTest(name, func(t *ssT) {
			x, y := &Account{"Ира", bal}, &Account{"Олег", 10}
			t.eq("результат", transfer(x, y, sum), ok)
			t.eq("отправитель", x.Balance, a)
			t.eq("получатель", y.Balance, b)
		})
	}
	check("Обычный перевод", 100, 30, true, 70, 40)
	check("Весь остаток", 100, 100, true, 0, 110)
	check("Не хватает денег", 100, 101, false, 100, 10)
	check("Нулевая сумма", 100, 0, false, 100, 10)
	check("Отрицательная сумма", 100, -50, false, 100, 10)
}
