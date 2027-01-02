package main

import "strconv"

func sumCells(cells []any) int {
	sum := 0
	for _, c := range cells {
		switch v := c.(type) {
		case int:
			sum += v
		case string:
			if n, err := strconv.Atoi(v); err == nil {
				sum += n
			}
		case bool:
			if v {
				sum++
			}
		}
	}
	return sum
}
