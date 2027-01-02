package main

import (
	"errors"
	"fmt"
	"reflect"
	"strings"
	"sync"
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
	ssTest("Номера по порядку", func(t *ssT) {
		s := NewStore()
		t.eq("первый", s.Add("http://a"), 1)
		t.eq("второй", s.Add("http://a"), 2)
	})
	ssTest("Переходы", func(t *ssT) {
		s := NewStore()
		id := s.Add("http://a")
		for range 3 {
			u, err := s.Visit(id)
			t.eq("адрес", u, "http://a")
			t.ok(err == nil, "ошибки быть не должно")
		}
		n, _ := s.Visits(id)
		t.eq("переходов", n, 3)
	})
	ssTest("Неизвестный номер", func(t *ssT) {
		s := NewStore()
		_, err := s.Visit(5)
		t.ok(errors.Is(err, ErrNotFound), "Visit должна вернуть ErrNotFound")
		_, err = s.Visits(0)
		t.ok(errors.Is(err, ErrNotFound), "Visits должна вернуть ErrNotFound")
	})
	ssTest("Одновременная работа", func(t *ssT) {
		s := NewStore()
		ids := make([]int, 200)
		var wg sync.WaitGroup
		for i := range ids {
			wg.Go(func() {
				ids[i] = s.Add(fmt.Sprint("http://", i))
				s.Visit(ids[i])
			})
		}
		wg.Wait()
		seen := map[int]bool{}
		for _, id := range ids {
			seen[id] = true
			n, _ := s.Visits(id)
			t.eq("переходов", n, 1)
		}
		t.eq("разных номеров", len(seen), 200)
	})
}
