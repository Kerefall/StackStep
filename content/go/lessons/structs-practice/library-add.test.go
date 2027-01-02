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
	fresh := func() map[int]*Book {
		return map[int]*Book{1: {Title: "Обрыв"}, 2: {Title: "Вий"}, 3: {Title: "Нос", Reader: "Лев"}}
	}
	text := func(err error) string {
		if err == nil {
			return ""
		}
		return err.Error()
	}
	ssTest("Выдача книги", func(t *ssT) {
		b := fresh()
		t.eq("ошибка", text(lend(b, 1, "Ира")), "")
		t.eq("читатель", b[1].Reader, "Ира")
	})
	ssTest("Книги нет", func(t *ssT) {
		t.eq("ошибка", text(lend(fresh(), 99, "Ира")), "книга не найдена")
	})
	ssTest("Книга занята", func(t *ssT) {
		b := fresh()
		t.eq("ошибка", text(lend(b, 3, "Ира")), "книга уже выдана")
		t.eq("читатель", b[3].Reader, "Лев")
	})
	ssTest("Список на руках", func(t *ssT) {
		b := fresh()
		lend(b, 1, "Ира")
		lend(b, 2, "Ира")
		for range 10 {
			t.eq("книги Иры", onHands(b, "Ира"), []string{"Вий", "Обрыв"})
		}
		t.eq("книги Льва", onHands(b, "Лев"), []string{"Нос"})
		t.eq("книги Оли", onHands(b, "Оля"), []string{})
	})
}
