package main

import (
	"fmt"
	"strings"
)

func main() {
	var first, last string
	fmt.Scan(&first, &last)

	f := []rune(first)
	l := []rune(last)
	result := string(f[0]) + "." + string(l[0]) + "."
	fmt.Println(strings.ToUpper(result))
}
