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
	ssTest("Две попытки", func(t *ssT) {
		try := newLimiter(2)
		for i, want := range []bool{true, true, false, false} {
			t.eq(fmt.Sprintf("вызов %d", i+1), try(), want)
		}
	})
	ssTest("Ноль попыток", func(t *ssT) {
		try := newLimiter(0)
		t.eq("первый вызов", try(), false)
	})
	ssTest("Ограничители независимы", func(t *ssT) {
		a, b := newLimiter(1), newLimiter(1)
		t.eq("a, вызов 1", a(), true)
		t.eq("a, вызов 2", a(), false)
		t.eq("b, вызов 1", b(), true)
		t.eq("b, вызов 2", b(), false)
	})
	ssTest("Много попыток", func(t *ssT) {
		try := newLimiter(100)
		n := 0
		for range 250 {
			if try() {
				n++
			}
		}
		t.eq("разрешено из 250", n, 100)
	})
}
