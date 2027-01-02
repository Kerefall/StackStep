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

type ssLinks struct{ err error }

func (l ssLinks) Shorten(u string) (string, error) {
	if l.err != nil {
		return "", fmt.Errorf("сервис: %w", l.err)
	}
	return "c1", nil
}

func (l ssLinks) Resolve(c string) (string, error) {
	if l.err != nil {
		return "", fmt.Errorf("сервис: %w", l.err)
	}
	return "http://site/" + c, nil
}

func main() {
	check := func(name string, err error, method, path, body string, want Response) {
		ssTest(name, func(t *ssT) { t.eq("ответ", handle(ssLinks{err}, method, path, body), want) })
	}
	good := `{"url":"http://a.ru"}`
	check("Создание", nil, "POST", "/links", good, Response{201, `{"code":"c1"}`, ""})
	check("Неверный JSON", nil, "POST", "/links", `{"url"`, Response{Status: 400})
	check("Неверный адрес", ErrBadURL, "POST", "/links", good, Response{Status: 400})
	check("Сбой при создании", errors.New("диск"), "POST", "/links", good, Response{Status: 500})
	check("Переход", nil, "GET", "/c1", "", Response{302, "", "http://site/c1"})
	check("Неизвестный код", ErrNotFound, "GET", "/zz", "", Response{Status: 404})
	check("Сбой при переходе", errors.New("диск"), "GET", "/c1", "", Response{Status: 500})
	check("Корень", nil, "GET", "/", "", Response{Status: 404})
	check("Вложенный путь", nil, "GET", "/a/b", "", Response{Status: 404})
	check("Другой метод", nil, "DELETE", "/c1", "", Response{Status: 404})
}
