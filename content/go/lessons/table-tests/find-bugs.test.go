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
	run := func(f func(int) int) bool {
		for _, c := range cases() {
			if f(c.sum) != c.want {
				return false
			}
		}
		return true
	}
	good := func(s int) int {
		if s <= 0 {
			return -1
		}
		if s >= 2000 {
			return 0
		}
		return 300
	}
	ssTest("Верная реализация проходит", func(t *ssT) { t.ok(run(good), "таблица отвергает правильную функцию") })
	bad := []struct {
		name string
		f    func(int) int
	}{
		{"Ошибка: бесплатно только больше 2000", func(s int) int {
			if s == 2000 {
				return 300
			}
			return good(s)
		}},
		{"Ошибка: бесплатно уже с 1999", func(s int) int {
			if s == 1999 {
				return 0
			}
			return good(s)
		}},
		{"Ошибка: ноль считается заказом", func(s int) int {
			if s == 0 {
				return 300
			}
			return good(s)
		}},
		{"Ошибка: отрицательные не проверяются", func(s int) int {
			if s < 0 {
				return 300
			}
			return good(s)
		}},
		{"Ошибка: сумма 1 отвергается", func(s int) int {
			if s == 1 {
				return -1
			}
			return good(s)
		}},
	}
	for _, b := range bad {
		ssTest(b.name, func(t *ssT) { t.ok(!run(b.f), "ни один случай не поймал эту ошибку") })
	}
}
