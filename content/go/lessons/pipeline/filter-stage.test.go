package main

import (
	"context"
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
	even := func(n int) bool { return n%2 == 0 }
	feed := func(nums ...int) <-chan int {
		ch := make(chan int, len(nums))
		for _, n := range nums {
			ch <- n
		}
		close(ch)
		return ch
	}
	read := func(ch <-chan int) []int {
		var out []int
		for v := range ch {
			out = append(out, v)
		}
		return out
	}
	ssTest("Отбор", func(t *ssT) {
		t.eq("значения", read(keep(context.Background(), feed(1, 2, 3, 4), even)), []int{2, 4})
	})
	ssTest("Пустой вход", func(t *ssT) { t.eq("значения", read(keep(context.Background(), feed(), even)), []int{}) })
	ssTest("Отмена при ожидании входа", func(t *ssT) {
		ctx, cancel := context.WithCancel(context.Background())
		out := keep(ctx, make(chan int), even)
		cancel()
		t.eq("значения", read(out), []int{})
	})
	ssTest("Отмена при отправке", func(t *ssT) {
		ctx, cancel := context.WithCancel(context.Background())
		passed := make(chan bool, 1)
		out := keep(ctx, feed(2), func(int) bool { passed <- true; return true })
		<-passed
		cancel()
		t.ok(len(read(out)) <= 1, "лишние значения")
	})
}
