package main

func ways(n int) int {
	previous, current := 0, 1
	for i := 0; i < n; i++ {
		previous, current = current, previous+current
	}
	return current
}
