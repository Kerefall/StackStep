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
	ssTest("Пример из условия", func(t *ssT) { t.eq("сумма", sumCells([]any{5, "10", true, "нет", nil}), 16) })
	ssTest("false не прибавляется", func(t *ssT) { t.eq("сумма", sumCells([]any{false, 2}), 2) })
	ssTest("Дробные пропускаются", func(t *ssT) { t.eq("сумма", sumCells([]any{1.5, "2.5", 3}), 3) })
	ssTest("Отрицательные строки", func(t *ssT) { t.eq("сумма", sumCells([]any{"-4", 1}), -3) })
	ssTest("Пусто", func(t *ssT) { t.eq("сумма", sumCells(nil), 0) })
}
