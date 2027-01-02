package main

type StockError struct {
	Item       string
	Want, Have int
}

func (e *StockError) Error() string {
	return ""
}

func reserve(stock map[string]int, item string, n int) error {
	stock[item] -= n
	return nil
}
