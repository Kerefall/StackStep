package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)
	var visits map[string]int
	for i := 0; i < n; i++ {
		var name string
		fmt.Scan(&name)
		visits[name]++
	}
	fmt.Println(visits["anna"])
}
