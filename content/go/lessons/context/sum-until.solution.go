package main

import "context"

func process(ctx context.Context, items []int, f func(int) int) (int, error) {
	sum := 0
	for _, it := range items {
		if err := ctx.Err(); err != nil {
			return sum, err
		}
		sum += f(it)
	}
	return sum, nil
}
