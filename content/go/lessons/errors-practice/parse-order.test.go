package main

import (
	"errors"
	"fmt"
	"reflect"
	"strconv"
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
	bad := func(name, s string, check func(error) bool) {
		ssTest(name, func(t *ssT) {
			o, err := parseOrder(s)
			t.ok(err != nil, "нужна ошибка")
			t.eq("заказ при ошибке", o, Order{})
			t.ok(strings.HasPrefix(fmt.Sprint(err), fmt.Sprintf("заказ %q: ", s)), "текст ошибки: "+fmt.Sprint(err))
			t.ok(check(err), fmt.Sprintf("внутри не та ошибка: %v", err))
		})
	}
	ssTest("Верный заказ", func(t *ssT) {
		o, err := parseOrder("чай:3")
		t.ok(err == nil, fmt.Sprint("неожиданная ошибка: ", err))
		t.eq("заказ", o, Order{"чай", 3})
	})
	isFormat := func(err error) bool { return errors.Is(err, ErrFormat) }
	bad("Нет двоеточия", "чай", isFormat)
	bad("Пустое название", ":3", isFormat)
	bad("Не число", "чай:три", func(err error) bool { return errors.Is(err, strconv.ErrSyntax) })
	bad("Пустое количество", "чай:", func(err error) bool { return errors.Is(err, strconv.ErrSyntax) })
	bad("Ноль", "чай:0", func(err error) bool {
		var e *CountError
		return errors.As(err, &e) && e.Count == 0
	})
	bad("Отрицательное количество", "чай:-4", func(err error) bool {
		var e *CountError
		return errors.As(err, &e) && e.Count == -4
	})
}
