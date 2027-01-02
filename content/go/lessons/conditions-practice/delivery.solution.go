package main

import "fmt"

func main() {
	var weight, order int
	fmt.Scan(&weight, &order)

	switch {
	case weight > 10000:
		fmt.Println("Слишком тяжело")
	case order >= 5000:
		fmt.Println(0)
	case weight <= 500:
		fmt.Println(200)
	case weight <= 2000:
		fmt.Println(350)
	default:
		fmt.Println(600)
	}
}
