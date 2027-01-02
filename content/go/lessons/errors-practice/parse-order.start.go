package main

import "errors"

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
	return Order{}, nil
}
