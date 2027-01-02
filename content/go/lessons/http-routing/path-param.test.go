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
	check := func(pattern, path string, want map[string]string, ok bool) {
		ssTest(pattern+" и "+path, func(t *ssT) {
			got, res := match(pattern, path)
			t.eq("совпадение", res, ok)
			if ok {
				t.eq("параметры", got, want)
			}
		})
	}
	check("/users/{id}/posts", "/users/42/posts", map[string]string{"id": "42"}, true)
	check("/{a}/{b}", "/x/y", map[string]string{"a": "x", "b": "y"}, true)
	check("/about", "/about", map[string]string{}, true)
	check("/users/{id}", "/orders/42", nil, false)
	check("/users/{id}", "/users/42/posts", nil, false)
	check("/users/{id}", "/users/", nil, false)
}
