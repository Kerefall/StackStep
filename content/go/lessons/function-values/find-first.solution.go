package main

func firstMatch(from, to int, ok func(int) bool) int {
	for n := from; n <= to; n++ {
		if ok(n) {
			return n
		}
	}
	return -1
}
