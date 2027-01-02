package main

func clamp(levels []int, max int) {
	for _, v := range levels {
		if v > max {
			v = max
		}
	}
}
