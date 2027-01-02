package main

func bestPay(pay []int) int {
	even, odd := 0, 0
	for i, p := range pay {
		if i%2 == 0 {
			even += p
		} else {
			odd += p
		}
	}
	return max(even, odd)
}
