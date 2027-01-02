package main

func exitSteps(grid []string) int {
	rows, cols := len(grid), len(grid[0])
	if grid[0][0] == '#' {
		return -1
	}
	type cell struct{ r, c int }
	dist := map[cell]int{{0, 0}: 0}
	queue := []cell{{0, 0}}
	for len(queue) > 0 {
		v := queue[0]
		queue = queue[1:]
		for _, u := range []cell{{v.r + 1, v.c}, {v.r - 1, v.c}, {v.r, v.c + 1}, {v.r, v.c - 1}} {
			if u.r < 0 || u.r >= rows || u.c < 0 || u.c >= cols || grid[u.r][u.c] == '#' {
				continue
			}
			if _, seen := dist[u]; !seen {
				dist[u] = dist[v] + 1
				queue = append(queue, u)
			}
		}
	}
	if d, ok := dist[cell{rows - 1, cols - 1}]; ok {
		return d
	}
	return -1
}
