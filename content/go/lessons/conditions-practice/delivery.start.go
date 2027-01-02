package main

import "fmt"

func main() {
	var weight, order int
	fmt.Scan(&weight, &order)

	switch {
	case weight <= 500:
		fmt.Println(200)
		// Добавьте остальные случаи.
	}
}
