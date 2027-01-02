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
	check := func(name, body string, code int, want string) {
		ssTest(name, func(t *ssT) {
			s, r := handleNote([]byte(body))
			t.eq("код", s, code)
			t.eq("ответ", r, want)
		})
	}
	check("Успех", `{"text":"  купить чай "}`, 201, `{"text":"купить чай"}`)
	check("Кавычки в тексте", `{"text":"\"да\""}`, 201, `{"text":"\"да\""}`)
	check("Неверный JSON", `{"text":`, 400, `{"error":"неверный JSON"}`)
	check("Не тот тип", `{"text":5}`, 400, `{"error":"неверный JSON"}`)
	check("Пробелы", `{"text":"   "}`, 422, `{"error":"пустой текст"}`)
	check("Нет поля", `{}`, 422, `{"error":"пустой текст"}`)
}
