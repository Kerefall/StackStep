package main

import (
	"fmt"
	"reflect"
	"strings"
	"testing"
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
	ssTest("Результат", func(t *ssT) {
		t.eq("телефон", digitsOnly("+7 (912) 345-67-89"), "79123456789")
		t.eq("русский текст", digitsOnly("дом 5, кв. 12"), "512")
		t.eq("пусто", digitsOnly(""), "")
		t.eq("без цифр", digitsOnly("нет"), "")
	})
	ssTest("Не больше двух выделений", func(t *ssT) {
		in := strings.Repeat("a1", 200)
		n := testing.AllocsPerRun(50, func() { digitsOnly(in) })
		t.ok(n <= 2, fmt.Sprintf("выделений на вызов: %.0f", n))
	})
}
