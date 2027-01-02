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
	for i := 0; i < n; i++ {
		sum += <-results
	}
	fmt.Println(sum)
}
