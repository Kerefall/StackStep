package main

import (
	"fmt"
	"strings"
)

func main() {
	var first, last string
	fmt.Scan(&first, &last)

	// first[:1] возьмёт один байт, а не букву.
	result := first[:1] + "." + last[:1] + "."
	fmt.Println(strings.ToUpper(result))
}
