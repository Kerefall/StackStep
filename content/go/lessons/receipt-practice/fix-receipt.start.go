package main

import "fmt"

func main() {
	const coffeePrice = 180
	const bunPrice = 95
	bunCount := 2

	buns := bunPrice
	total := coffeePrice

	fmt.Println("Кофе:", coffeePrice)
	fmt.Println("Булочки:", buns)
	fmt.Println("Итого:", total)
	fmt.Println(bunCount)
}
