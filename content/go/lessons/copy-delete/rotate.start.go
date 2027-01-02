package main

func rotate(names []string, k int) []string {
	return append(names[k:], names[:k]...)
}
