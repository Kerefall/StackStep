package main

func clamp(levels []int, max int) {
	for i, v := range levels {
		if v > max {
			levels[i] = max
		}
	}
}
