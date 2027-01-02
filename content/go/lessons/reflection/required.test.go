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

type ssForm struct {
	Name  string `required:"true"`
	Note  string
	Age   int  `required:"true"`
	agree bool `required:"true"`
}

func main() {
	ssTest("Пустая форма", func(t *ssT) { t.eq("поля", missing(ssForm{}), []string{"Name", "Age", "agree"}) })
	ssTest("Часть заполнена", func(t *ssT) { t.eq("поля", missing(ssForm{Name: "Ира", agree: true}), []string{"Age"}) })
	ssTest("Указатель", func(t *ssT) { t.eq("поля", missing(&ssForm{Name: "Ира", Age: 3}), []string{"agree"}) })
	ssTest("Не структура", func(t *ssT) {
		t.eq("число", missing(5), []string(nil))
		t.eq("nil", missing(nil), []string(nil))
		t.eq("nil-указатель", missing((*ssForm)(nil)), []string(nil))
	})
}
