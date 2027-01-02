package main

import "fmt"

func main() {
	var cakes, size int
	fmt.Scan(&cakes, &size)

	boxes := (cakes + size - 1) / size
	fmt.Println(boxes, boxes*size-cakes)
}
