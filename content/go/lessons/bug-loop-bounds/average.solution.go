package main

import "fmt"


func main() {
	var n int
	fmt.Scan(&n)
	sum := 0
	for i := 0; i < n; i++ {
		var grade int
		fmt.Scan(&grade)
		sum += grade
	}
	average := float64(sum) / float64(n)
	fmt.Printf("%.2f\n", average)
}
