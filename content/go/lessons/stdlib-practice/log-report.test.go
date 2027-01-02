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
	check := func(name, in, want string) {
		ssTest(name, func(t *ssT) {
			got, err := summarize(strings.NewReader(in))
			t.ok(err == nil, fmt.Sprint("неожиданная ошибка: ", err))
			t.eq("отчёт", got, want)
		})
	}
	check("Три строки", "2025-06-05T10:00:00Z ERROR оплата: нет связи\n2025-06-05T10:10:00Z INFO вход\n2025-06-05T11:30:00Z ERROR диск полон\n", `{"total":3,"errors":2,"span":"1h30m0s"}`)
	check("Неверные строки", "мусор\nвчера ERROR упало всё\n2025-06-05T10:00:00Z INFO старт\n\n", `{"total":1,"errors":0,"span":"0s"}`)
	check("Пустой журнал", "", `{"total":0,"errors":0,"span":"0s"}`)
	check("ERROR только в сообщении", "2025-06-05T10:00:00Z INFO код ERROR исправлен", `{"total":1,"errors":0,"span":"0s"}`)
}
