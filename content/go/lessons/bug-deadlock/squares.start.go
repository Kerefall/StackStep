package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)
	results := make(chan int)
	for i := 1; i <= n; i++ {
		go func() {
			results <- i * i
		}()
	}
	sum := 0
	for v := range results {
		sum += v
	}
	fmt.Println(sum)
}
