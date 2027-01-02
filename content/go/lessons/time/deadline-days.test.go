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
	check := func(a, b string, want int) {
		ssTest(a+" → "+b, func(t *ssT) {
			n, err := daysLeft(a, b)
			t.ok(err == nil, fmt.Sprint("неожиданная ошибка: ", err))
			t.eq("дней", n, want)
		})
	}
	check("2024-02-28", "2024-03-01", 2)
	check("2025-02-28", "2025-03-01", 1)
	check("2025-05-10", "2025-05-10", 0)
	check("2025-01-02", "2024-12-31", -2)
	ssTest("Неверные даты", func(t *ssT) {
		_, err := daysLeft("2025-02-30", "2025-03-01")
		t.ok(err != nil, "30 февраля не бывает")
		_, err = daysLeft("2025-02-01", "завтра")
		t.ok(err != nil, "нужна ошибка для второй даты")
	})
}
