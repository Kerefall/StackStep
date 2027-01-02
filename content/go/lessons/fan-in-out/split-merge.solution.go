package main

import "sync"

func fanOut(in <-chan string, n int, f func(string) int) <-chan int {
	out := make(chan int)
	var wg sync.WaitGroup
	for range n {
		wg.Go(func() {
			for s := range in {
				out <- f(s)
			}
		})
	}
	go func() {
		wg.Wait()
		close(out)
	}()
	return out
}
