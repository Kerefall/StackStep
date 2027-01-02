package main

func unique[T comparable](items []T) []T {
	seen := make(map[T]bool)
	var out []T
	for _, it := range items {
		if !seen[it] {
			seen[it] = true
			out = append(out, it)
		}
	}
	return out
}
