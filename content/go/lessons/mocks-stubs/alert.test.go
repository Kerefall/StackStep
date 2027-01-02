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

type ssSensor struct {
	t   int
	err error
}

func (s ssSensor) Read() (int, error) { return s.t, s.err }

func main() {
	ssTest("Подмена запоминает вызовы", func(t *ssT) {
		e := errors.New("нет связи")
		f := &fakeNotifier{err: e}
		t.ok(f.Notify("а") == e, "Notify должна вернуть поле err")
		f.Notify("б")
		t.eq("messages", f.messages, []string{"а", "б"})
	})
	ssTest("Перегрев", func(t *ssT) {
		f := &fakeNotifier{}
		t.ok(check(ssSensor{t: 95}, f) == nil, "ошибки быть не должно")
		t.eq("сообщения", f.messages, []string{"перегрев: 95"})
	})
	ssTest("Ровно 80 — норма", func(t *ssT) {
		f := &fakeNotifier{}
		check(ssSensor{t: 80}, f)
		t.eq("сообщения", f.messages, []string{})
	})
	ssTest("Датчик сломан", func(t *ssT) {
		e, f := errors.New("датчик"), &fakeNotifier{}
		t.ok(errors.Is(check(ssSensor{t: 999, err: e}, f), e), "нужно вернуть ошибку датчика")
		t.eq("сообщения", f.messages, []string{})
	})
	ssTest("Уведомление не ушло", func(t *ssT) {
		e := errors.New("сеть")
		t.ok(errors.Is(check(ssSensor{t: 81}, &fakeNotifier{err: e}), e), "нужно вернуть ошибку Notify")
	})
}
