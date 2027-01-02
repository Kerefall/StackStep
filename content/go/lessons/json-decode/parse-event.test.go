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
	ssTest("Полное событие", func(t *ssT) {
		e, err := parseEvent([]byte(`{"user":{"name":"Ира"},"kind":"login","count":3}`))
		t.ok(err == nil, fmt.Sprint("неожиданная ошибка: ", err))
		t.eq("событие", e, Event{"Ира", "login", 3})
	})
	ssTest("count не прислали", func(t *ssT) {
		e, _ := parseEvent([]byte(`{"user":{"name":"Лев"},"kind":"exit"}`))
		t.eq("событие", e, Event{"Лев", "exit", 1})
	})
	ssTest("count равен нулю", func(t *ssT) {
		e, _ := parseEvent([]byte(`{"kind":"exit","count":0}`))
		t.eq("Count", e.Count, 0)
	})
	for _, s := range []string{`{"user":{"name":"Лев"}}`, `{"kind":`, `{"kind":"a","count":"3"}`} {
		ssTest("Ошибка для "+s, func(t *ssT) {
			e, err := parseEvent([]byte(s))
			t.ok(err != nil, "нужна ошибка")
			t.eq("событие", e, Event{})
		})
	}
}
