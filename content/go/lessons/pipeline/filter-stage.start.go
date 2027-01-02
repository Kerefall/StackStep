package main

import "context"

func keep(ctx context.Context, in <-chan int, ok func(int) bool) <-chan int {
	out := make(chan int)
	close(out)
	return out
}
