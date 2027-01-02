package main

import "fmt"

func main() {
	var minutes int
	fmt.Scan(&minutes)

	if minutes <= 15 {
		fmt.Println("Бесплатно")
	} else {
		fmt.Println("100 руб.")
	}
}
