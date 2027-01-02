package main

import (
	"bufio"
	"fmt"
	"io"
	"strings"
)

func grep(w io.Writer, r io.Reader, word string) (int, error) {
	in := bufio.NewScanner(r)
	found := 0
	for n := 1; in.Scan(); n++ {
		if strings.Contains(in.Text(), word) {
			fmt.Fprintf(w, "%d:%s\n", n, in.Text())
			found++
		}
	}
	return found, in.Err()
}
