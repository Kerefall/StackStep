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
	a := []int{10, 20, 30, 40, 50}
	ssTest("Внутри", func(t *ssT) { t.eq("search(a, 40)", search(a, 40), 3) })
	ssTest("Края", func(t *ssT) {
		t.eq("search(a, 10)", search(a, 10), 0)
		t.eq("search(a, 50)", search(a, 50), 4)
	})
	ssTest("Нет такого", func(t *ssT) {
		t.eq("search(a, 35)", search(a, 35), -1)
		t.eq("search(a, 99)", search(a, 99), -1)
	})
	ssTest("Пустой срез", func(t *ssT) { t.eq("search(nil, 1)", search(nil, 1), -1) })
	ssTest("Много запросов", func(t *ssT) {
		big := make([]int, 300000)
		for i := range big {
			big[i] = i * 2
		}
		for i := 0; i < 100000; i++ {
			if got := search(big, 599998-(i%100)*2); got != 299999-i%100 {
				t.ok(false, "неверный индекс в большом срезе")
				return
			}
		}
	})
}
