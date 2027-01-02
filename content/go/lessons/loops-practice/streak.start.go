package main

import "fmt"

func main() {
	var days string
	fmt.Scan(&days)

	best := 0
	for _, d := range days {
		if d == '+' {
			best++
		}
	}
	fmt.Println(best)
}
