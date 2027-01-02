package main

func compose(f, g func(int) int) func(int) int {
	return func(x int) int {
		return g(f(x))
	}
}

func repeat(f func(int) int, n int) func(int) int {
	return func(x int) int {
		for range n {
			x = f(x)
		}
		return x
	}
}
