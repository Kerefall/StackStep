package main

type Item struct {
	Name  string
	Price int
	Count int
}

func total(items []Item) int {
	sum := 0
	for _, it := range items {
		sum += it.Price * it.Count
	}
	return sum
}
