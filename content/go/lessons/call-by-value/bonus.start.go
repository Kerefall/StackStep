package main

import "fmt"

func addBonus(balance, purchase int) {
	balance += purchase * 5 / 100
}

func main() {
	var balance, purchase int
	fmt.Scan(&balance, &purchase)

	addBonus(balance, purchase)
	fmt.Println("Баланс:", balance)
}
