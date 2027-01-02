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

type ssMem struct {
	data  map[string]string
	saves int
	err   error
}

func (m *ssMem) Save(c, u string) error {
	m.saves++
	if m.err != nil {
		return m.err
	}
	m.data[c] = u
	return nil
}

func (m *ssMem) Load(c string) (string, error) {
	u, ok := m.data[c]
	if !ok {
		return "", ErrNotFound
	}
	return u, nil
}

func ssNew() (*Service, *ssMem) {
	m := &ssMem{data: map[string]string{}}
	return NewService(m), m
}

func main() {
	ssTest("Создать и найти", func(t *ssT) {
		s, _ := ssNew()
		c, err := s.Shorten("https://a.ru")
		t.ok(err == nil, "ошибки быть не должно")
		t.eq("код", c, "c1")
		u, _ := s.Resolve(c)
		t.eq("адрес", u, "https://a.ru")
		c, _ = s.Shorten("http://b.ru")
		t.eq("второй код", c, "c2")
	})
	ssTest("Повторный адрес", func(t *ssT) {
		s, m := ssNew()
		s.Shorten("http://a.ru")
		c, _ := s.Shorten("http://a.ru")
		t.eq("код", c, "c1")
		t.eq("сохранений", m.saves, 1)
	})
	ssTest("Неверный адрес", func(t *ssT) {
		s, m := ssNew()
		_, err := s.Shorten("a.ru")
		t.ok(errors.Is(err, ErrBadURL), "нужна ErrBadURL")
		t.eq("сохранений", m.saves, 0)
	})
	ssTest("Хранилище отказало", func(t *ssT) {
		s, m := ssNew()
		m.err = errors.New("диск полон")
		c, err := s.Shorten("http://a.ru")
		t.eq("код", c, "")
		t.ok(errors.Is(err, m.err), "исходная ошибка должна быть внутри")
		t.eq("текст", fmt.Sprint(err), "сохранение: диск полон")
		m.err = nil
		c, _ = s.Shorten("http://a.ru")
		t.eq("код после восстановления", c, "c1")
	})
	ssTest("Неизвестный код", func(t *ssT) {
		s, _ := ssNew()
		_, err := s.Resolve("zz")
		t.ok(errors.Is(err, ErrNotFound), "внутри должна быть ErrNotFound")
		t.eq("текст", fmt.Sprint(err), `код "zz": ссылка не найдена`)
	})
}
