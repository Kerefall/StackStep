package main

import (
	"errors"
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
	calls := 0
	bad := errors.New("есть пробел")
	noSpaces := func(s string) error {
		calls++
		if strings.Contains(s, " ") {
			return bad
		}
		return nil
	}
	ssTest("Короткая строка", func(t *ssT) {
		err := newRule(8, noSpaces)("пароль")
		t.ok(err != nil && err.Error() == "слишком коротко", fmt.Sprintf("получена ошибка: %v", err))
		t.eq("вызовов next", calls, 0)
	})
	ssTest("Длина в символах", func(t *ssT) {
		t.ok(newRule(6, nil)("пароль") == nil, "строка из 6 букв должна подойти")
		t.ok(newRule(7, nil)("пароль") != nil, "6 букв меньше 7")
	})
	ssTest("Передаёт проверку дальше", func(t *ssT) {
		t.ok(newRule(3, noSpaces)("a b c") == bad, "нужно вернуть ошибку из next")
		t.ok(newRule(3, noSpaces)("abc") == nil, "ошибки быть не должно")
	})
	ssTest("Цепочка из двух правил", func(t *ssT) {
		rule := newRule(2, newRule(4, nil))
		t.ok(rule("abc") != nil, "второе правило требует 4 символа")
		t.ok(rule("abcd") == nil, "ошибки быть не должно")
	})
}
