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
	title := strings.ToLower(strings.TrimSpace(in.Text()))

	letters := []rune(title)
	title = strings.ToUpper(string(letters[:1])) + string(letters[1:])

	fmt.Printf("%s (%d)\n", title, len(letters))
}
