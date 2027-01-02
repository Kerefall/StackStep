package main

import (
	"fmt"
	"unicode/utf8"
)

func main() {
	var word string
	fmt.Scan(&word)

	fmt.Println(utf8.RuneCountInString(word), len(word))
}
