package main

import "fmt"

func main() {
	var d, t int
	fmt.Scan(&d, &t)

	speed := float64(d / t * 60)
	fmt.Printf("%.1f км/ч\n", speed)
}
