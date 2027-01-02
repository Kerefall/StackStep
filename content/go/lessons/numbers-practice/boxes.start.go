package main

import "fmt"

func main() {
	var cakes, size int
	fmt.Scan(&cakes, &size)

	boxes := cakes / size
	fmt.Println(boxes, 0)
}
