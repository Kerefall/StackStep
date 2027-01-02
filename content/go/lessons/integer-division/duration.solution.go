package main

import "fmt"

func main() {
	var total int
	fmt.Scan(&total)

	hours := total / 60
	minutes := total % 60
	fmt.Printf("%d:%02d\n", hours, minutes)
}
