package main

import "context"

func process(ctx context.Context, items []int, f func(int) int) (int, error) {
	sum := 0
	for _, it := range items {
		sum += f(it)
	}
	return sum, nil
}
