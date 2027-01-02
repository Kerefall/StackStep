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
	in.Scan()
	shop := in.Text()

	fmt.Printf("[%s] %s\n", shop, product)
}
