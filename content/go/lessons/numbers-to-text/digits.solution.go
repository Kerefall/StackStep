package main

import (
	"fmt"
	"strconv"
)

func main() {
	var n int
	fmt.Scan(&n)

	text := strconv.Itoa(n)
	fmt.Println(len(text), "№"+text)
}
