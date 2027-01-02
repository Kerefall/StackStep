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
	text := func(err error) string {
		if err == nil {
			return ""
		}
		return err.Error()
	}
	ssTest("Карта: успех", func(t *ssT) {
		c := &Card{Balance: 500, Limit: 300}
		t.eq("ошибка", text(c.Pay(300)), "")
		t.eq("баланс", c.Balance, 200)
	})
	ssTest("Карта: отказы", func(t *ssT) {
		c := &Card{Balance: 100, Limit: 300}
		t.eq("ошибка для 301", text(c.Pay(301)), "превышен лимит")
		t.eq("ошибка для 101", text(c.Pay(101)), "недостаточно средств")
		t.eq("баланс", c.Balance, 100)
	})
	ssTest("Бонусы", func(t *ssT) {
		b := &Bonus{Points: 50}
		t.eq("ошибка для 51", text(b.Pay(51)), "недостаточно баллов")
		t.eq("ошибка для 50", text(b.Pay(50)), "")
		t.eq("баллы", b.Points, 0)
	})
	ssTest("Первый подходящий способ", func(t *ssT) {
		b, c1, c2 := &Bonus{10}, &Card{500, 500}, &Card{900, 900}
		t.eq("номер", payAny(200, b, c1, c2), 1)
		t.eq("баланс первой карты", c1.Balance, 300)
		t.eq("баланс второй карты", c2.Balance, 900)
		t.eq("баллы", b.Points, 10)
	})
	ssTest("Никто не смог", func(t *ssT) {
		t.eq("номер", payAny(1000, &Bonus{10}), -1)
		t.eq("без способов", payAny(1), -1)
	})
}
