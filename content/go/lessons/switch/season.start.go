package main

import "fmt"

func main() {
	var month int
	fmt.Scan(&month)

	switch month {
	case 12, 1, 2:
		fmt.Println("зима")
	}
}
