package main

import (
	"fmt"
	"reflect"
	"strings"
	"sync"
	"time"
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
		in := make([]int, 50)
		want := make([]int, 50)
		for i := range in {
			in[i], want[i] = i, i*2
		}
		t.eq("результат", runPool(in, 4, func(n int) int { return n * 2 }), want)
	})
	ssTest("Не больше заданного числа", func(t *ssT) {
		var mu sync.Mutex
		now, peak := 0, 0
		runPool(make([]int, 30), 3, func(int) int {
			mu.Lock()
			now++
			peak = max(peak, now)
			mu.Unlock()
			time.Sleep(time.Millisecond)
			mu.Lock()
			now--
			mu.Unlock()
			return 0
		})
		t.ok(peak <= 3, fmt.Sprint("одновременно работало ", peak))
	})
	ssTest("Работают все обработчики", func(t *ssT) {
		var all sync.WaitGroup
		all.Add(3)
		runPool([]int{1, 2, 3}, 3, func(int) int { all.Done(); all.Wait(); return 0 })
	})
	ssTest("Обработчиков больше, чем задач", func(t *ssT) { t.eq("результат", runPool([]int{7}, 5, func(n int) int { return n }), []int{7}) })
	ssTest("Пусто", func(t *ssT) { t.eq("результат", runPool(nil, 2, func(n int) int { return n }), []int{}) })
}
