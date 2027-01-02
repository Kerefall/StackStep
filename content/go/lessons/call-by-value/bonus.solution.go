package main

import "fmt"

func addBonus(balance, purchase int) int {
	return balance + purchase*5/100
}

func main() {
	var balance, purchase int
	fmt.Scan(&balance, &purchase)

	balance = addBonus(balance, purchase)
	fmt.Println("Баланс:", balance)
}
