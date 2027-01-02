package main

func receive(stock map[string]int, item string, count int) {
	stock[item] = count
}
