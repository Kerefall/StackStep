package main

func newLimiter(max int) func() bool {
	return func() bool {
		return false
	}
}
