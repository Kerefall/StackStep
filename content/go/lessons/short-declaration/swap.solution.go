package main

import "fmt"

func main() {
	first := "Борис"
	second := "Анна"

	first, second = second, first

	fmt.Println("Первая:", first)
	fmt.Println("Вторая:", second)
}
