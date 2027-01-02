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
	ssTest("Свободно", func(t *ssT) { t.eq("3x3", exitSteps([]string{"...", "...", "..."}), 4) })
	ssTest("Змейка", func(t *ssT) { t.eq("змейка", exitSteps([]string{"...", "##.", "...", ".##", "..."}), 10) })
	ssTest("Пути нет", func(t *ssT) { t.eq("закрыто", exitSteps([]string{".#", "#."}), -1) })
	ssTest("Стена на краях", func(t *ssT) {
		t.eq("старт", exitSteps([]string{"#."}), -1)
		t.eq("финиш", exitSteps([]string{".#"}), -1)
	})
	ssTest("Одна клетка", func(t *ssT) { t.eq("1x1", exitSteps([]string{"."}), 0) })
}
