package main

func minCapacity(weights []int, days int) int {
	total := 0
	for _, w := range weights {
		total += w
	}
	return (total + days - 1) / days
}
