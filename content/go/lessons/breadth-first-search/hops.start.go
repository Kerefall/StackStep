package main

func hops(graph map[string][]string, from, to string) int {
	for _, u := range graph[from] {
		if u == to {
			return 1
		}
	}
	return -1
}
