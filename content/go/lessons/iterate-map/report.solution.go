package main

import (
	"fmt"
	"slices"
)

func report(expenses map[string]int) []string {
	names := make([]string, 0, len(expenses))
	for name := range expenses {
		names = append(names, name)
	}
	slices.Sort(names)

	lines := make([]string, 0, len(names))
	for _, name := range names {
		lines = append(lines, fmt.Sprintf("%s: %d", name, expenses[name]))
	}
	return lines
}
