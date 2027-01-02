package main

func sumCells(cells []any) int {
	sum := 0
	for _, c := range cells {
		if n, ok := c.(int); ok {
			sum += n
		}
	}
	return sum
}
