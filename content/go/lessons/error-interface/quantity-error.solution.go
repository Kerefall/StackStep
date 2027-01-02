package main

import "fmt"

type StockError struct {
	Item       string
	Want, Have int
}

func (e *StockError) Error() string {
	return fmt.Sprintf("%s: нужно %d, есть %d", e.Item, e.Want, e.Have)
}

func reserve(stock map[string]int, item string, n int) error {
	if n <= 0 {
		return fmt.Errorf("неверное количество: %d", n)
	}
	if have := stock[item]; have < n {
		return &StockError{Item: item, Want: n, Have: have}
	}
	stock[item] -= n
	return nil
}
