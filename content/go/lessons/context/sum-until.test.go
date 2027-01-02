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
	id := func(n int) int { return n }
	ssTest("Без отмены", func(t *ssT) {
		s, err := process(context.Background(), []int{1, 2, 3}, id)
		t.eq("сумма", s, 6)
		t.ok(err == nil, "ошибки быть не должно")
	})
	ssTest("Отмена посередине", func(t *ssT) {
		ctx, cancel := context.WithCancel(context.Background())
		defer cancel()
		calls := 0
		s, err := process(ctx, []int{1, 2, 3, 4}, func(n int) int {
			calls++
			if n == 2 {
				cancel()
			}
			return n
		})
		t.eq("сумма", s, 3)
		t.eq("вызовов f", calls, 2)
		t.ok(errors.Is(err, context.Canceled), "нужна ошибка context.Canceled")
	})
	ssTest("Отменён заранее", func(t *ssT) {
		ctx, cancel := context.WithCancel(context.Background())
		cancel()
		s, err := process(ctx, []int{5}, id)
		t.eq("сумма", s, 0)
		t.ok(err != nil, "нужна ошибка")
	})
}
