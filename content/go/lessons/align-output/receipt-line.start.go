package main

import "fmt"

func main() {
	var name string
	var count, price float64
	fmt.Scan(&name, &count, &price)

	fmt.Printf("%s %.0f %.2f|\n", name, count, count*price)
}
