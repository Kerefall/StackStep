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
	ssTest("Успех", func(t *ssT) {
		m := map[string]int{"чай": 5}
		t.ok(reserve(m, "чай", 5) == nil, "ошибки быть не должно")
		t.eq("остаток", m["чай"], 0)
	})
	ssTest("Не хватает", func(t *ssT) {
		m := map[string]int{"чай": 5}
		err := reserve(m, "чай", 6)
		e, ok := err.(*StockError)
		t.ok(ok, fmt.Sprintf("нужна *StockError, получено %T", err))
		t.eq("поля", *e, StockError{"чай", 6, 5})
		t.eq("текст", err.Error(), "чай: нужно 6, есть 5")
		t.eq("остаток", m["чай"], 5)
	})
	ssTest("Неизвестный товар", func(t *ssT) {
		err := reserve(map[string]int{}, "мёд", 1)
		t.ok(err != nil, "нужна ошибка")
		t.eq("текст", err.Error(), "мёд: нужно 1, есть 0")
	})
	ssTest("Неверное количество", func(t *ssT) {
		for _, n := range []int{0, -2} {
			err := reserve(map[string]int{"чай": 5}, "чай", n)
			t.ok(err != nil, "нужна ошибка")
			t.eq("текст", err.Error(), fmt.Sprint("неверное количество: ", n))
		}
	})
}
