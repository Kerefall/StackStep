package main

func hasDuplicate(a []int) bool {
	seen := map[int]bool{}
	for _, x := range a {
		if seen[x] {
			return true
		}
		seen[x] = true
	}
	return false
}
