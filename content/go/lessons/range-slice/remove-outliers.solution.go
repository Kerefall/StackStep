package main

func validReadings(readings []int, low, high int) []int {
	var result []int
	for _, r := range readings {
		if r >= low && r <= high {
			result = append(result, r)
		}
	}
	return result
}
