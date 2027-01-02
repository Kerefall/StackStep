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
	check := func(name string, words []string, w string, n int) {
		ssTest(name, func(t *ssT) {
			for range 20 {
				gw, gn := topWord(words)
				t.eq("слово", gw, w)
				t.eq("количество", gn, n)
			}
		})
	}
	check("Регистр не важен", []string{"Чай", "кофе", "чай", "сок"}, "чай", 2)
	check("Равенство счётчиков", []string{"сок", "вода"}, "вода", 1)
	check("Равенство после подсчёта", []string{"б", "а", "в", "а", "б"}, "а", 2)
	check("Пустой список", nil, "", 0)
	check("Одно слово", []string{"ПРИВЕТ"}, "привет", 1)
}
