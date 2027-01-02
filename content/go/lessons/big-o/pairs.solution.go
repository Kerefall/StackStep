package main

func countPairs(a []int, target int) int {
	seen := map[int]int{}
	count := 0
	for _, x := range a {
		count += seen[target-x]
		seen[x]++
	}
	return count
}
