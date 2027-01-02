package main

func groupBy[T any, K comparable](items []T, key func(T) K) map[K][]T {
	groups := make(map[K][]T)
	for _, it := range items {
		k := key(it)
		groups[k] = append(groups[k], it)
	}
	return groups
}

func reduce[T, R any](items []T, start R, f func(R, T) R) R {
	acc := start
	for _, it := range items {
		acc = f(acc, it)
	}
	return acc
}
