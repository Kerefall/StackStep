package main

import "fmt"

func main() {
	var word string
	fmt.Scan(&word)
	count := 0
	for i := 0; i < len(word); i++ {
		if string(word[i]) == "а" {
			count++
		}
	}
	fmt.Println(count)
}
