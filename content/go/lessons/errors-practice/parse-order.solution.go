package main

import (
	"errors"
	"fmt"
	"strconv"
	"strings"
)

type Order struct {
	Item  string
	Count int
}

var ErrFormat = errors.New("нужен формат товар:количество")

type CountError struct{ Count int }

func (e *CountError) Error() string {
	return "количество должно быть больше нуля"
}

func parseOrder(s string) (Order, error) {
	item, rest, ok := strings.Cut(s, ":")
	if !ok || item == "" {
		return Order{}, fmt.Errorf("заказ %q: %w", s, ErrFormat)
	}
	n, err := strconv.Atoi(rest)
	if err != nil {
		return Order{}, fmt.Errorf("заказ %q: %w", s, err)
	}
	if n < 1 {
		return Order{}, fmt.Errorf("заказ %q: %w", s, &CountError{Count: n})
	}
	return Order{Item: item, Count: n}, nil
}
