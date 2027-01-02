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
	ssTest("Разносторонний", func(t *ssT) { t.eq("triangleKind(3, 4, 5)", triangleKind(3, 4, 5), "разносторонний") })
	ssTest("Равносторонний", func(t *ssT) { t.eq("triangleKind(7, 7, 7)", triangleKind(7, 7, 7), "равносторонний") })
	ssTest("Равнобедренный при любом порядке", func(t *ssT) {
		t.eq("triangleKind(5, 5, 8)", triangleKind(5, 5, 8), "равнобедренный")
		t.eq("triangleKind(5, 8, 5)", triangleKind(5, 8, 5), "равнобедренный")
		t.eq("triangleKind(8, 5, 5)", triangleKind(8, 5, 5), "равнобедренный")
	})
	ssTest("Вырожденный случай", func(t *ssT) {
		t.eq("triangleKind(1, 2, 3)", triangleKind(1, 2, 3), "не треугольник")
		t.eq("triangleKind(3, 1, 2)", triangleKind(3, 1, 2), "не треугольник")
		t.eq("triangleKind(2, 3, 1)", triangleKind(2, 3, 1), "не треугольник")
	})
	ssTest("Слишком длинная сторона", func(t *ssT) { t.eq("triangleKind(2, 2, 9)", triangleKind(2, 2, 9), "не треугольник") })
	ssTest("Нулевые и отрицательные стороны", func(t *ssT) {
		t.eq("triangleKind(0, 0, 0)", triangleKind(0, 0, 0), "не треугольник")
		t.eq("triangleKind(-3, -3, -3)", triangleKind(-3, -3, -3), "не треугольник")
	})
}
