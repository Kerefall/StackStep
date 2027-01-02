package main

import "fmt"

func report(expenses map[string]int) []string {
	var lines []string
	for name, sum := range expenses {
		lines = append(lines, fmt.Sprint(name, sum))
	}
	return lines
}
