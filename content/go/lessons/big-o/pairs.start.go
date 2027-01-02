package main

func countPairs(a []int, target int) int {
	count := 0
	for i := 1; i < len(a); i++ {
		if a[i-1]+a[i] == target {
			count++
		}
	}
	return count
}
