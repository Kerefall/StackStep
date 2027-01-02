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
	names := func(fs []File) []string {
		var out []string
		for _, f := range fs {
			out = append(out, f.Name)
		}
		return out
	}
	ssTest("Все правила вместе", func(t *ssT) {
		fs := []File{{"b.txt", 5, false}, {"img", 0, true}, {"a.txt", 5, false}, {"big.iso", 900, false}, {"doc", 10, true}}
		sortFiles(fs)
		t.eq("порядок", names(fs), []string{"doc", "img", "big.iso", "a.txt", "b.txt"})
	})
	ssTest("Равные папки", func(t *ssT) {
		fs := []File{{"я", 0, true}, {"а", 0, true}}
		sortFiles(fs)
		t.eq("порядок", names(fs), []string{"а", "я"})
	})
	ssTest("Пустой срез", func(t *ssT) { sortFiles(nil) })
}
