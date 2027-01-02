package main

func receive(stock map[string]int, item string, count int) {
	stock[item] += count
	if stock[item] == 0 {
		delete(stock, item)
	}
}
