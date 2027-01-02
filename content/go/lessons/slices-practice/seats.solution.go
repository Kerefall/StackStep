package main

import "fmt"

func hasPair(row []int) bool {
	for j := 1; j < len(row); j++ {
		if row[j-1] == 0 && row[j] == 0 {
			return true
		}
	}
	return false
}

func main() {
	var n, m int
	fmt.Scan(&n, &m)

	var found []int
	for i := range n {
		row := make([]int, m)
		for j := range row {
			fmt.Scan(&row[j])
		}
		if hasPair(row) {
			found = append(found, i+1)
		}
	}

	if len(found) == 0 {
		fmt.Println("нет")
		return
	}
	for _, r := range found {
		fmt.Print(r, " ")
	}
	fmt.Println()
}
