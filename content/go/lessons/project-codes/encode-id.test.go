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

func main() {
	for id, want := range map[int]string{0: "0", 9: "9", 10: "a", 35: "z", 36: "A", 61: "Z", 62: "10", 3843: "ZZ", 3844: "100", 125: "21"} {
		ssTest(fmt.Sprintf("encode(%d)", id), func(t *ssT) { t.eq("код", encode(id), want) })
	}
	ssTest("Коды не повторяются", func(t *ssT) {
		seen := map[string]bool{}
		for i := range 10000 {
			seen[encode(i)] = true
		}
		t.eq("разных кодов", len(seen), 10000)
	})
	ssTest("Верные адреса", func(t *ssT) {
		for _, s := range []string{"http://a.ru", "https://example.com/путь?x=1"} {
			t.ok(checkURL(s) == nil, s+" должен подойти")
		}
	})
	ssTest("Неверные адреса", func(t *ssT) {
		for _, s := range []string{"", "a.ru", "ftp://a.ru", "http://", "https://", "http://a b.ru", "xhttp://a.ru"} {
			t.ok(errors.Is(checkURL(s), ErrBadURL), fmt.Sprintf("%q не должен подойти", s))
		}
	})
}
