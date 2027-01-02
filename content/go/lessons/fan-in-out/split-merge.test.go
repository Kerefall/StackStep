package main

import (
	"fmt"
	"reflect"
	"slices"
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
	feed := func(s ...string) <-chan string {
		ch := make(chan string, len(s))
		for _, x := range s {
			ch <- x
		}
		close(ch)
		return ch
	}
	read := func(ch <-chan int) []int {
		var out []int
		for v := range ch {
			out = append(out, v)
		}
		slices.Sort(out)
		return out
	}
	size := func(s string) int { return len(s) }
	ssTest("Все результаты на месте", func(t *ssT) {
		t.eq("результаты", read(fanOut(feed("a", "bbb", "cc"), 2, size)), []int{1, 2, 3})
	})
	ssTest("Работают одновременно", func(t *ssT) {
		var all sync.WaitGroup
		all.Add(3)
		got := read(fanOut(feed("a", "b", "c"), 3, func(string) int { all.Done(); all.Wait(); return 1 }))
		t.eq("результаты", got, []int{1, 1, 1})
	})
	ssTest("Пустой вход", func(t *ssT) { t.eq("результаты", read(fanOut(feed(), 4, size)), []int{}) })
}
