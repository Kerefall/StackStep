package main

import (
	"fmt"
	"reflect"
	"strings"
	"sync"
	"sync/atomic"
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
	ssTest("Загрузка по требованию", func(t *ssT) {
		n := 0
		l := newLazy(func() string { n++; return "данные" })
		t.eq("вызовов до Get", n, 0)
		t.eq("Get", l.Get(), "данные")
		t.eq("Get повторно", l.Get(), "данные")
		t.eq("вызовов load", n, 1)
	})
	ssTest("Много горутин", func(t *ssT) {
		var n atomic.Int64
		l := newLazy(func() string { return fmt.Sprint("v", n.Add(1)) })
		out := make([]string, 50)
		var wg sync.WaitGroup
		for i := range out {
			wg.Go(func() { out[i] = l.Get() })
		}
		wg.Wait()
		for _, s := range out {
			t.eq("результат", s, "v1")
		}
	})
}
