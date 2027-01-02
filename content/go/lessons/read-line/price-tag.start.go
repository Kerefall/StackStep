package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	product := in.Text()

	// Прочитайте вторую строку и напечатайте ценник.
	fmt.Println(product)
}
