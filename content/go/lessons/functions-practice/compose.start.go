package main

func compose(f, g func(int) int) func(int) int {
	return f
}

func repeat(f func(int) int, n int) func(int) int {
	return f
}
