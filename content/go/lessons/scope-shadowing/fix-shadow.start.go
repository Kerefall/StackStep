package main

import "fmt"

func main() {
	var total int
	fmt.Scan(&total)

	price := total
	if total >= 3000 {
		price := total - total/10
		fmt.Println("отладка:", price)
	}
	fmt.Println(price)
}
