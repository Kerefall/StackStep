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
	good := func(s string, want int) {
		ssTest("Верное время "+s, func(t *ssT) {
			got, err := parseClock(s)
			t.ok(err == nil, fmt.Sprintf("неожиданная ошибка: %v", err))
			t.eq("минуты", got, want)
		})
	}
	bad := func(name, s string) {
		ssTest(name, func(t *ssT) {
			got, err := parseClock(s)
			t.ok(err != nil, fmt.Sprintf("для %q нужна ошибка", s))
			t.eq("число минут при ошибке", got, 0)
		})
	}
	good("07:30", 450)
	good("00:00", 0)
	good("23:59", 1439)
	bad("Часов больше 23", "24:00")
	bad("Минут больше 59", "12:60")
	bad("Не хватает цифры", "7:30")
	bad("Другой разделитель", "07-30")
	bad("Буквы вместо цифр", "ab:cd")
	bad("Знак вместо цифры", "+5:30")
	bad("Минус в минутах", "05:-3")
	bad("Пустая строка", "")
}
