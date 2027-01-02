package main

import (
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
	ssTest("Три задачи", func(t *ssT) {
		jobs := []func() int{func() int { return 30 }, func() int { return 10 }, func() int { return 20 }}
		t.eq("результаты", collect(jobs), []int{10, 20, 30})
	})
	ssTest("Нет задач", func(t *ssT) { t.eq("результаты", collect(nil), []int{}) })
	ssTest("Задачи идут одновременно", func(t *ssT) {
		var all sync.WaitGroup
		all.Add(3)
		job := func() int { all.Done(); all.Wait(); return 1 }
		t.eq("результаты", collect([]func() int{job, job, job}), []int{1, 1, 1})
	})
}
