package main

func bestPay(pay []int) int {
	before, best := 0, 0
	for _, p := range pay {
		before, best = best, max(best, before+p)
	}
	return best
}
