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
	items := []string{"чай", "мёд"}
	ssTest("Границы списка", func(t *ssT) {
		m := Model{Items: items}
		t.eq("вверх с первого", update(m, "up").Cursor, 0)
		m = update(update(m, "down"), "down")
		t.eq("вниз дважды", m.Cursor, 1)
	})
	ssTest("Отметка", func(t *ssT) {
		m := update(Model{Items: items, Cursor: 1}, "space")
		t.eq("отмечен", m.Done[1], true)
		t.eq("снят", update(m, "space").Done[1], false)
	})
	ssTest("Старая модель цела", func(t *ssT) {
		m := Model{Items: items, Done: map[int]bool{0: true}}
		update(m, "space")
		t.eq("Done", m.Done, map[int]bool{0: true})
	})
	ssTest("Пустой список", func(t *ssT) {
		m := update(update(Model{}, "down"), "space")
		t.eq("Cursor", m.Cursor, 0)
		t.eq("отметок", len(m.Done), 0)
	})
	ssTest("Другая клавиша", func(t *ssT) { t.eq("модель", update(Model{Items: items}, "x"), Model{Items: items}) })
}
