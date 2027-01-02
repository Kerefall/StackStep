package main

func swap(a, b *int) {
	if a == nil || b == nil {
		return
	}
	*a, *b = *b, *a
}
