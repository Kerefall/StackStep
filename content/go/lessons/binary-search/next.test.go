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
	times := []int{360, 420, 480, 1380}
	ssTest("Между поездами", func(t *ssT) { t.eq("nextTrain(421)", nextTrain(times, 421), 480) })
	ssTest("Точно по расписанию", func(t *ssT) { t.eq("nextTrain(420)", nextTrain(times, 420), 420) })
	ssTest("Раннее утро", func(t *ssT) { t.eq("nextTrain(0)", nextTrain(times, 0), 360) })
	ssTest("Поезда кончились", func(t *ssT) { t.eq("nextTrain(1381)", nextTrain(times, 1381), -1) })
	ssTest("Пустое расписание", func(t *ssT) { t.eq("nextTrain(nil)", nextTrain(nil, 5), -1) })
}
