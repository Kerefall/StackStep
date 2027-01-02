package main

func filter[T any](items []T, keep func(T) bool) []T {
	return items
}
