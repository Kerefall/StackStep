package main

import "strings"

func topWord(words []string) (string, int) {
	count := make(map[string]int)
	for _, w := range words {
		count[strings.ToLower(w)]++
	}

	best, bestCount := "", 0
	for w, n := range count {
		if n > bestCount || (n == bestCount && w < best) {
			best, bestCount = w, n
		}
	}
	return best, bestCount
}
