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
	ssTest("Крупная монета не первой", func(t *ssT) { t.eq("minCoins(6, [1 3 4])", minCoins(6, []int{1, 3, 4}), 2) })
	ssTest("Две разные", func(t *ssT) { t.eq("minCoins(7, [4 3])", minCoins(7, []int{4, 3}), 2) })
	ssTest("Нельзя", func(t *ssT) { t.eq("minCoins(3, [2])", minCoins(3, []int{2}), -1) })
	ssTest("Ноль", func(t *ssT) { t.eq("minCoins(0, [5])", minCoins(0, []int{5}), 0) })
	ssTest("Десять тысяч", func(t *ssT) { t.eq("minCoins(10000)", minCoins(10000, []int{1, 7, 10}), 1000) })
}
