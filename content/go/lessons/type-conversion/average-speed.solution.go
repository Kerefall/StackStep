package main

import "fmt"

func main() {
	var d, t int
	fmt.Scan(&d, &t)

	speed := float64(d) * 60 / float64(t)
	fmt.Printf("%.1f км/ч\n", speed)
}
