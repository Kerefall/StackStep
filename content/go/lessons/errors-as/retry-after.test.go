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
	base := &RetryError{After: 30}
	ssTest("Нет ошибки", func(t *ssT) { t.eq("ожидание", waitTime(nil), 0) })
	ssTest("Ошибка без обёртки", func(t *ssT) { t.eq("ожидание", waitTime(base), 30) })
	ssTest("Две обёртки", func(t *ssT) {
		t.eq("ожидание", waitTime(fmt.Errorf("a: %w", fmt.Errorf("b: %w", base))), 30)
	})
	ssTest("Внутри errors.Join", func(t *ssT) { t.eq("ожидание", waitTime(errors.Join(errors.New("x"), base)), 30) })
	ssTest("Другая ошибка", func(t *ssT) { t.eq("ожидание", waitTime(errors.New("диск")), -1) })
}
