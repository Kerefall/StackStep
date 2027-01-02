package main

import "fmt"

func main() {
	sum := 0
	for {
		var x int
		fmt.Scan(&x)
		sum += x
		break
	}
	fmt.Println(sum)
}
