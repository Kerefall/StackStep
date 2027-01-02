package main

func evens(max int) <-chan int {
	ch := make(chan int)
	go func() {
		defer close(ch)
		for i := 2; i <= max; i += 2 {
			ch <- i
		}
	}()
	return ch
}
