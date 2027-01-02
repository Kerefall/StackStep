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
	empty := [9]rune([]rune("........."))
	ssTest("Ход в пустую клетку", func(t *ssT) {
		got, ok := move(empty, 4, 'X')
		t.eq("ok", ok, true)
		t.eq("поле", string(got[:]), "....X....")
		t.eq("исходное поле", string(empty[:]), ".........")
	})
	ssTest("Клетка занята", func(t *ssT) {
		b := [9]rune([]rune("X........"))
		got, ok := move(b, 0, 'O')
		t.eq("ok", ok, false)
		t.eq("поле", string(got[:]), "X........")
	})
	ssTest("За границами", func(t *ssT) {
		_, ok := move(empty, 9, 'X')
		t.eq("pos = 9", ok, false)
		_, ok = move(empty, -1, 'X')
		t.eq("pos = -1", ok, false)
	})
	ssTest("Последняя клетка", func(t *ssT) {
		got, ok := move(empty, 8, 'O')
		t.eq("ok", ok, true)
		t.eq("поле", string(got[:]), "........O")
	})
}
