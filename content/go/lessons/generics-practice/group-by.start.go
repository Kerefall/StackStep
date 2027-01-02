package main

func groupBy[T any, K comparable](items []T, key func(T) K) map[K][]T {
	return nil
}

func reduce[T, R any](items []T, start R, f func(R, T) R) R {
	return start
}
