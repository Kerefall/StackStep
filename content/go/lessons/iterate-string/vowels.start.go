package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	line := in.Text()

	vowels, digits := 0, 0
	for _, r := range line {
		if r == 'а' {
			vowels++
		}
	}
	fmt.Println(vowels, digits)
}
