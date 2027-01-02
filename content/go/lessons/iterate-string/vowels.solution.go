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
	line := strings.ToLower(in.Text())

	vowels, digits := 0, 0
	for _, r := range line {
		switch {
		case strings.ContainsRune("аеёиоуыэюя", r):
			vowels++
		case r >= '0' && r <= '9':
			digits++
		}
	}
	fmt.Println(vowels, digits)
}
