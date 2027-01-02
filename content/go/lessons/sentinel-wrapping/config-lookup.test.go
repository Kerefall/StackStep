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
	cfg := map[string]string{"host": "local", "token": ""}
	ssTest("Значение есть", func(t *ssT) {
		v, err := getSetting(cfg, "host")
		t.ok(err == nil, "ошибки быть не должно")
		t.eq("значение", v, "local")
	})
	ssTest("Ключа нет", func(t *ssT) {
		_, err := getSetting(cfg, "port")
		t.ok(errors.Is(err, ErrMissing), "errors.Is(err, ErrMissing) должно быть true")
		t.ok(!errors.Is(err, ErrEmpty), "это не ErrEmpty")
		t.eq("текст", fmt.Sprint(err), `настройка "port": не задана`)
	})
	ssTest("Пустое значение", func(t *ssT) {
		_, err := getSetting(cfg, "token")
		t.ok(errors.Is(err, ErrEmpty), "errors.Is(err, ErrEmpty) должно быть true")
		t.eq("текст", fmt.Sprint(err), `настройка "token": пустое значение`)
	})
}
