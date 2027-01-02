package main

import "fmt"

const (
	New = iota + 1
	Paid
	Shipped
	Delivered
)

func main() {
	fmt.Println(New, Paid, Shipped, Delivered)
}
