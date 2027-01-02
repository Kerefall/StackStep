package main

import "fmt"

func section(text string) {
	fmt.Println("<p>")
	defer fmt.Println("</p>")
	if text == "-" {
		return
	}
	fmt.Println(text)
}

func main() {
	var text string
	fmt.Scan(&text)
	section(text)
}
