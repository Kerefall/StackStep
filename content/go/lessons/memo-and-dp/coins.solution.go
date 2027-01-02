package main

func minCoins(amount int, coins []int) int {
	best := make([]int, amount+1)
	for s := 1; s <= amount; s++ {
		best[s] = -1
		for _, c := range coins {
			if c <= s && best[s-c] >= 0 && (best[s] < 0 || best[s-c]+1 < best[s]) {
				best[s] = best[s-c] + 1
			}
		}
	}
	return best[amount]
}
