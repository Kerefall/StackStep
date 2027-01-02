package main

import "fmt"

func main() {
	var n, m int
	fmt.Scan(&n, &m)

	for range n {
		row := make([]int, m)
		for j := range row {
			fmt.Scan(&row[j])
		}
		// Найдите в row два нуля подряд.
	}

	fmt.Println("нет")
}
