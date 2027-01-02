package main

import "fmt"

func main() {
	var days string
	fmt.Scan(&days)

	best, current := 0, 0
	for _, d := range days {
		if d == '+' {
			current++
		} else {
			current = 0
		}
		if current > best {
			best = current
		}
	}
	fmt.Println(best)
}
