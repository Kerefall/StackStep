package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)

	for row := 1; row <= n; row++ {
		fmt.Println("#")
	}
}
