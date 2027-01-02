package main

import "fmt"

const (
	New = iota
	Paid
	Shipped
	Delivered
)

func main() {
	fmt.Println(New, Paid, Shipped, Delivered)
}
