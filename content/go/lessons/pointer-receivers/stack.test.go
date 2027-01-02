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
	ssTest("Отмена в обратном порядке", func(t *ssT) {
		var h History
		h.Push("ввод")
		h.Push("вставка")
		a, ok := h.Undo()
		t.eq("первая отмена", a, "вставка")
		t.eq("ok", ok, true)
		a, ok = h.Undo()
		t.eq("вторая отмена", a, "ввод")
		t.eq("ok", ok, true)
	})
	ssTest("Пустая история", func(t *ssT) {
		var h History
		a, ok := h.Undo()
		t.eq("действие", a, "")
		t.eq("ok", ok, false)
	})
	ssTest("Добавление после отмены", func(t *ssT) {
		var h History
		h.Push("а")
		h.Undo()
		h.Push("б")
		a, _ := h.Undo()
		t.eq("отмена", a, "б")
		_, ok := h.Undo()
		t.eq("ok", ok, false)
	})
}
