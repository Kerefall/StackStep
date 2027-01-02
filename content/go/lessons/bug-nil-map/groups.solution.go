package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)
	groups := make(map[string]map[string]int)
	for i := 0; i < n; i++ {
		var group, name string
		var score int
		fmt.Scan(&group, &name, &score)
		if groups[group] == nil {
			groups[group] = make(map[string]int)
		}
		groups[group][name] = score
	}
	var group, name string
	fmt.Scan(&group, &name)
	fmt.Println(groups[group][name])
}
