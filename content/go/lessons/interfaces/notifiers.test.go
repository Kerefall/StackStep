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

type ssLoud struct{}

func (ssLoud) Message(s string) string { return strings.ToUpper(s) }

func main() {
	ssTest("СМС", func(t *ssT) { t.eq("Message", SMS{Phone: "112"}.Message("тест"), "смс на 112: тест") })
	ssTest("Push", func(t *ssT) { t.eq("Message", Push{}.Message("тест"), "push: тест") })
	ssTest("Рассылка по порядку", func(t *ssT) {
		t.eq("сообщения", broadcast([]Notifier{Push{}, SMS{"7"}}, "ура"), []string{"push: ура", "смс на 7: ура"})
	})
	ssTest("Незнакомый тип тоже подходит", func(t *ssT) {
		t.eq("сообщения", broadcast([]Notifier{ssLoud{}}, "эй"), []string{"ЭЙ"})
	})
}
