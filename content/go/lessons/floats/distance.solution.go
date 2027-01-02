package main

import (
	"fmt"
	"math"
)

func main() {
	var x, y float64
	fmt.Scan(&x, &y)

	fmt.Printf("%.2f км\n", math.Sqrt(x*x+y*y))
}
