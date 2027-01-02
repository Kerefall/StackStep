package main

import (
	"fmt"
	"strings"
)

func main() {
	var number string
	fmt.Scan(&number)

	hidden := len(number) - 4
	fmt.Println(strings.Repeat("*", hidden) + number[hidden:])
}
