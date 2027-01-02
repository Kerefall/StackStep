package main

import "fmt"

func main() {
	var name string
	fmt.Scan(&name)
	messages := make(chan string)
	messages <- "Привет, " + name
	fmt.Println(<-messages)
}
