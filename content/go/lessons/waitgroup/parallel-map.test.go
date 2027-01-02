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
	ssTest("Порядок результатов", func(t *ssT) {
		t.eq("результат", parallelMap([]int{1, 2, 3, 4}, func(n int) int { return n * 10 }), []int{10, 20, 30, 40})
	})
	ssTest("Пустой срез", func(t *ssT) { t.eq("результат", parallelMap(nil, func(n int) int { return n }), []int{}) })
	ssTest("Вызовы идут одновременно", func(t *ssT) {
		var all sync.WaitGroup
		all.Add(5)
		got := parallelMap([]int{1, 2, 3, 4, 5}, func(n int) int {
			all.Done()
			all.Wait()
			return -n
		})
		t.eq("результат", got, []int{-1, -2, -3, -4, -5})
	})
}
