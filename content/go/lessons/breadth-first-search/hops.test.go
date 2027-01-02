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
	g := map[string][]string{"А": {"Б"}, "Б": {"А", "В"}, "В": {"Б"}, "Я": {}}
	ssTest("Два перегона", func(t *ssT) { t.eq("hops(А, В)", hops(g, "А", "В"), 2) })
	ssTest("Та же станция", func(t *ssT) { t.eq("hops(Б, Б)", hops(g, "Б", "Б"), 0) })
	ssTest("Пути нет", func(t *ssT) { t.eq("hops(А, Я)", hops(g, "А", "Я"), -1) })
	ssTest("Две дороги разной длины", func(t *ssT) {
		r := map[string][]string{"1": {"2", "5"}, "2": {"1", "3"}, "3": {"2", "4"}, "4": {"3", "5"}, "5": {"4", "1"}}
		t.eq("hops(1, 4)", hops(r, "1", "4"), 2)
	})
}
