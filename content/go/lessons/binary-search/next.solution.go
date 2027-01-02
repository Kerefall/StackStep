package main

func nextTrain(times []int, now int) int {
	lo, hi := 0, len(times)
	for lo < hi {
		mid := lo + (hi-lo)/2
		if times[mid] < now {
			lo = mid + 1
		} else {
			hi = mid
		}
	}
	if lo == len(times) {
		return -1
	}
	return times[lo]
}
