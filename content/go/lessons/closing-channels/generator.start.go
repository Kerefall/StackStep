package main

func evens(max int) <-chan int {
	ch := make(chan int)
	close(ch)
	return ch
}
