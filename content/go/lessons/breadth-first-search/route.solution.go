package main

import "slices"

func route(graph map[string][]string, from, to string) []string {
	prev := map[string]string{from: from}
	queue := []string{from}
	for len(queue) > 0 {
		v := queue[0]
		queue = queue[1:]
		for _, u := range graph[v] {
			if _, seen := prev[u]; !seen {
				prev[u] = v
				queue = append(queue, u)
			}
		}
	}
	if _, ok := prev[to]; !ok {
		return nil
	}
	path := []string{to}
	for v := to; v != from; {
		v = prev[v]
		path = append(path, v)
	}
	slices.Reverse(path)
	return path
}
