package main

import "unicode/utf8"

func longest(words ...string) string {
	best, bestLen := "", 0
	for _, w := range words {
		if n := utf8.RuneCountInString(w); n > bestLen {
			best, bestLen = w, n
		}
	}
	return best
}
