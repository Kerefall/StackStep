package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)

	sum, best, goal := 0, 0, 0
	for range n {
		var steps int
		fmt.Scan(&steps)
		sum += steps
		if steps > best {
			best = steps
		}
		if steps >= 10000 {
			goal++
		}
	}

	fmt.Println(sum, best, goal)
}
