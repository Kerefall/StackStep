package main

func fanOut(in <-chan string, n int, f func(string) int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for s := range in {
			out <- f(s)
		}
	}()
	return out
}
