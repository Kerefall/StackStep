package main

import (
	"fmt"
	"strconv"
)

func main() {
	var n int
	fmt.Scan(&n)
	total := 0
	var err error
	for i := 0; i < n; i++ {
		var s string
		fmt.Scan(&s)
		var value int
		value, err = strconv.Atoi(s)
		if err != nil {
			break
		}
		total += value
	}
	if err != nil {
		fmt.Println("это не число")
		return
	}
	fmt.Println(total)
}
