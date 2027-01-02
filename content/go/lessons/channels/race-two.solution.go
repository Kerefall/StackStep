package main

func parallelSum(nums []int) int {
	ch := make(chan int)
	part := func(s []int) {
		total := 0
		for _, n := range s {
			total += n
		}
		ch <- total
	}
	mid := len(nums) / 2
	go part(nums[:mid])
	go part(nums[mid:])
	return <-ch + <-ch
}
