package main

import "fmt"

func main() {
	var name string
	fmt.Scan(&name)
	messages := make(chan string, 1)
	messages <- "Привет, " + name
	fmt.Println(<-messages)
}
