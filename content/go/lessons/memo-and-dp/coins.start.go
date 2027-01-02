package main

func minCoins(amount int, coins []int) int {
	for _, c := range coins {
		if c > 0 && amount%c == 0 {
			return amount / c
		}
	}
	return -1
}
