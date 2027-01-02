package main

import "slices"

func hasAnagrams(words []string) bool {
	seen := make(map[string]bool)
	for _, w := range words {
		letters := []rune(w)
		slices.Sort(letters)
		key := string(letters)
		if seen[key] {
			return true
		}
		seen[key] = true
	}
	return false
}
