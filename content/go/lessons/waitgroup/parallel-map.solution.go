package main

import "sync"

func parallelMap(items []int, f func(int) int) []int {
	out := make([]int, len(items))
	var wg sync.WaitGroup
	for i, it := range items {
		wg.Go(func() {
			out[i] = f(it)
		})
	}
	wg.Wait()
	return out
}
