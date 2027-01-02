package main

import (
	"fmt"
	"reflect"
	"strings"
	"time"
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
	ssTest("Пришёл ответ", func(t *ssT) {
		ch := make(chan string, 1)
		ch <- "готово"
		s, err := waitFor(ch, nil)
		t.eq("ответ", s, "готово")
		t.ok(err == nil, "ошибки быть не должно")
	})
	ssTest("Тайм-аут", func(t *ssT) {
		timeout := make(chan time.Time, 1)
		timeout <- time.Time{}
		s, err := waitFor(make(chan string), timeout)
		t.eq("ответ", s, "")
		t.eq("ошибка", fmt.Sprint(err), "время вышло")
	})
	ssTest("Канал закрыт", func(t *ssT) {
		ch := make(chan string)
		close(ch)
		_, err := waitFor(ch, nil)
		t.eq("ошибка", fmt.Sprint(err), "канал закрыт")
	})
}
