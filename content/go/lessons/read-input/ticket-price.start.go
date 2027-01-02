package main

import "fmt"

func main() {
	const adultPrice = 450
	const childPrice = 200

	var adults, children int
	// Прочитайте два числа и посчитайте стоимость.

	fmt.Printf("К оплате: %d руб.\n", adults*adultPrice+children)
}
