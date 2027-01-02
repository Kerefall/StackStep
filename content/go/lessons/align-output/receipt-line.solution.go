package main

import "fmt"

func main() {
	var name string
	var count, price float64
	fmt.Scan(&name, &count, &price)

	fmt.Printf("%-10s%4.0f%10.2f|\n", name, count, count*price)
}
