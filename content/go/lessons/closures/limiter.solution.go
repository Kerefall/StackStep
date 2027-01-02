package main

func newLimiter(max int) func() bool {
	used := 0
	return func() bool {
		if used >= max {
			return false
		}
		used++
		return true
	}
}
