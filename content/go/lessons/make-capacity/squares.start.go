package main

func squares(n int) []int {
	result := make([]int, n)
	for i := 1; i <= n; i++ {
		result = append(result, i*i)
	}
	return result
}
