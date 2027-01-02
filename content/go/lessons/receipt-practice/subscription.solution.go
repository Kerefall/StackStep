package main

import "fmt"

func main() {
	const monthPrice = 300
	const months = 12
	const freeMonths = 2

	full := monthPrice * months
	yearly := monthPrice * (months - freeMonths)

	fmt.Println("За 12 месяцев:", full)
	fmt.Println("При оплате за год:", yearly)
	fmt.Println("Экономия:", full-yearly)
}
