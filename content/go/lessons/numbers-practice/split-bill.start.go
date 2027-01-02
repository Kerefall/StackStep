package main

import "fmt"

func main() {
	var total, people int
	fmt.Scan(&total, &people)

	each := total / people // округляет вниз, а нужно вверх
	extra := 0

	fmt.Printf("С каждого: %d\n", each)
	fmt.Printf("Лишние копейки: %d\n", extra)
}
