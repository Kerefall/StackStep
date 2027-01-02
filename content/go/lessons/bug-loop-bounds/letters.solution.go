package main

import "fmt"

func main() {
	var word string
	fmt.Scan(&word)
	count := 0
	for _, r := range word {
		if r == 'а' {
			count++
		}
	}
	fmt.Println(count)
}
