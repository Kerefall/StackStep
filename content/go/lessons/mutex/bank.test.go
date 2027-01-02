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
	ssTest("Одновременные пополнения", func(t *ssT) {
		var a Account
		var wg sync.WaitGroup
		for range 200 {
			wg.Go(func() { a.Deposit(1) })
		}
		wg.Wait()
		t.eq("баланс", a.Balance(), 200)
	})
	ssTest("Деньги не снять дважды", func(t *ssT) {
		var a Account
		a.Deposit(100)
		got := make([]bool, 50)
		var wg sync.WaitGroup
		for i := range got {
			wg.Go(func() { got[i] = a.Withdraw(30) })
		}
		wg.Wait()
		n := 0
		for _, ok := range got {
			if ok {
				n++
			}
		}
		t.eq("успешных снятий", n, 3)
		t.eq("баланс", a.Balance(), 10)
	})
	ssTest("Не хватает денег", func(t *ssT) {
		var a Account
		t.eq("Withdraw(1)", a.Withdraw(1), false)
	})
}
