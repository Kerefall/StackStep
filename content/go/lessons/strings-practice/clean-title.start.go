package main

import (
	"bufio"
	"fmt"
	"os"
	"strings"
)

func main() {
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	title := strings.ToLower(in.Text())

	fmt.Printf("%s (%d)\n", title, len(title))
}
