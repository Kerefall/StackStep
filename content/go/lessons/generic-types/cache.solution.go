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
	if _, ok := c.data[key]; !ok {
		if len(c.order) == c.max {
			delete(c.data, c.order[0])
			c.order = c.order[1:]
		}
		c.order = append(c.order, key)
	}
	c.data[key] = value
}

func (c *Cache[K, V]) Get(key K) (V, bool) {
	v, ok := c.data[key]
	return v, ok
}
