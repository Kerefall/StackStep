package main

import (
	"fmt"
	"sync"
)

func square(wg *sync.WaitGroup, n int, out []int, i int) {
	defer wg.Done()
	out[i] = n * n
}

func main() {
	var n int
	fmt.Scan(&n)
	out := make([]int, n)
	var wg sync.WaitGroup
	for i := 0; i < n; i++ {
		wg.Add(1)
		go square(&wg, i+1, out, i)
	}
	wg.Wait()
	fmt.Println(out)
}
