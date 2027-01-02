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
	ssTest("Неверный размер", func(t *ssT) {
		_, err := NewPlaylist(0)
		t.ok(err != nil, "для 0 нужна ошибка")
	})
	ssTest("Добавление", func(t *ssT) {
		p, err := NewPlaylist(2)
		t.ok(err == nil, "ошибки быть не должно")
		t.eq("первая", p.Add("Рассвет"), true)
		t.eq("повтор", p.Add("Рассвет"), false)
		t.eq("пустая", p.Add(""), false)
		t.eq("вторая", p.Add("Закат"), true)
		t.eq("лишняя", p.Add("Полдень"), false)
		t.eq("список", p.Titles(), []string{"Рассвет", "Закат"})
	})
	ssTest("Список нельзя испортить снаружи", func(t *ssT) {
		p, _ := NewPlaylist(3)
		p.Add("Рассвет")
		p.Titles()[0] = "Шум"
		t.eq("список", p.Titles(), []string{"Рассвет"})
	})
}
