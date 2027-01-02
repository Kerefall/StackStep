package main

import (
	"errors"
	"fmt"
	"io"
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

type ssBroken struct{}

func (ssBroken) Read([]byte) (int, error) { return 0, errors.New("обрыв") }

var _ io.Reader = ssBroken{}

func main() {
	ssTest("Две находки", func(t *ssT) {
		var out strings.Builder
		n, err := grep(&out, strings.NewReader("кот спит\nпёс\nрыжий кот"), "кот")
		t.ok(err == nil, "ошибки быть не должно")
		t.eq("найдено", n, 2)
		t.eq("вывод", out.String(), "1:кот спит\n3:рыжий кот\n")
	})
	ssTest("Ничего нет", func(t *ssT) {
		var out strings.Builder
		n, _ := grep(&out, strings.NewReader("a\nb"), "x")
		t.eq("найдено", n, 0)
		t.eq("вывод", out.String(), "")
	})
	ssTest("Ошибка чтения", func(t *ssT) {
		var out strings.Builder
		_, err := grep(&out, ssBroken{}, "x")
		t.ok(err != nil, "ошибку источника нужно вернуть")
	})
}
