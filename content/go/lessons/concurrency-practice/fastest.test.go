package main

import (
	"context"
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
	wait := func(ctx context.Context) (string, error) { <-ctx.Done(); return "", ctx.Err() }
	say := func(s string) Source { return func(context.Context) (string, error) { return s, nil } }
	e1, e2 := errors.New("сбой А"), errors.New("сбой Б")
	fail := func(e error) Source { return func(context.Context) (string, error) { return "", e } }
	ssTest("Медленный не мешает", func(t *ssT) {
		v, err := first(context.Background(), []Source{wait, say("данные"), wait})
		t.eq("ответ", v, "данные")
		t.ok(err == nil, "ошибки быть не должно")
	})
	ssTest("Ошибка одного не провал", func(t *ssT) {
		v, _ := first(context.Background(), []Source{fail(e1), say("данные")})
		t.eq("ответ", v, "данные")
	})
	ssTest("Проигравшие отменены", func(t *ssT) {
		stopped := make(chan bool)
		slow := func(ctx context.Context) (string, error) { <-ctx.Done(); close(stopped); return "", ctx.Err() }
		first(context.Background(), []Source{slow, say("x")})
		<-stopped
	})
	ssTest("Ошиблись все", func(t *ssT) {
		v, err := first(context.Background(), []Source{fail(e1), fail(e2)})
		t.eq("ответ", v, "")
		t.ok(errors.Is(err, e1) && errors.Is(err, e2), fmt.Sprintf("нужны обе ошибки, получено: %v", err))
	})
	ssTest("Нет источников", func(t *ssT) {
		_, err := first(context.Background(), nil)
		t.eq("ошибка", fmt.Sprint(err), "нет источников")
	})
	ssTest("Отмена снаружи", func(t *ssT) {
		ctx, cancel := context.WithCancel(context.Background())
		cancel()
		_, err := first(ctx, []Source{wait})
		t.ok(errors.Is(err, context.Canceled), "нужна ошибка отмены")
	})
}
