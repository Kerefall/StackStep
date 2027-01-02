package main

import "fmt"

func main() {
	var total, people int
	fmt.Scan(&total, &people)

	each := (total + people - 1) / people
	extra := each*people - total

	fmt.Printf("С каждого: %d.%02d\n", each/100, each%100)
	fmt.Printf("Лишние копейки: %d\n", extra)
}
