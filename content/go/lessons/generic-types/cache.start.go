package main

type Cache[K comparable, V any] struct {
	max   int
	data  map[K]V
	order []K
}

func newCache[K comparable, V any](max int) *Cache[K, V] {
	return &Cache[K, V]{max: max, data: make(map[K]V)}
}

func (c *Cache[K, V]) Set(key K, value V) {
	c.data[key] = value
}

func (c *Cache[K, V]) Get(key K) (V, bool) {
	var zero V
	return zero, false
}
