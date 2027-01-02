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
	ssTest("Сохранить и прочитать", func(t *ssT) {
		c := newCache[string, int](2)
		c.Set("a", 1)
		v, ok := c.Get("a")
		t.eq("значение", v, 1)
		t.eq("ok", ok, true)
		_, ok = c.Get("b")
		t.eq("ok для b", ok, false)
	})
	ssTest("Вытеснение самого старого", func(t *ssT) {
		c := newCache[int, string](2)
		for i := range 4 {
			c.Set(i, fmt.Sprint(i))
		}
		for i, want := range []bool{false, false, true, true} {
			_, ok := c.Get(i)
			t.eq(fmt.Sprint("ключ ", i), ok, want)
		}
	})
	ssTest("Перезапись", func(t *ssT) {
		c := newCache[string, int](2)
		c.Set("a", 1)
		c.Set("b", 2)
		c.Set("a", 10)
		v, _ := c.Get("a")
		t.eq("a", v, 10)
		_, ok := c.Get("b")
		t.eq("b на месте", ok, true)
		c.Set("c", 3)
		_, ok = c.Get("a")
		t.eq("a вытеснен первым", ok, false)
	})
}
