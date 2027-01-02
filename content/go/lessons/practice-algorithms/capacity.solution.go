package main

func minCapacity(weights []int, days int) int {
	lo, hi := 0, 0
	for _, w := range weights {
		lo = max(lo, w)
		hi += w
	}
	for lo < hi {
		mid := lo + (hi-lo)/2
		used, load := 1, 0
		for _, w := range weights {
			if load+w > mid {
				used++
				load = 0
			}
			load += w
		}
		if used > days {
			lo = mid + 1
		} else {
			hi = mid
		}
	}
	return lo
}
