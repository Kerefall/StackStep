package main

import "slices"

func collect(jobs []func() int) []int {
	ch := make(chan int, len(jobs))
	for _, job := range jobs {
		go func() { ch <- job() }()
	}
	out := make([]int, 0, len(jobs))
	for range jobs {
		out = append(out, <-ch)
	}
	slices.Sort(out)
	return out
}
