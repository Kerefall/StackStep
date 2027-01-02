package main

func topWord(words []string) (string, int) {
	count := make(map[string]int)
	for _, w := range words {
		count[w]++
	}
	return "", 0
}
