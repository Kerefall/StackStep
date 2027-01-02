package main

type Item struct {
	Name  string
	Price int
	Count int
}

func total(items []Item) int {
	return len(items)
}
