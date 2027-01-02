package main

import "fmt"

func section(text string) {
	fmt.Println("<p>")
	if text == "-" {
		return
	}
	fmt.Println(text)
	fmt.Println("</p>")
}

func main() {
	var text string
	fmt.Scan(&text)
	section(text)
}
