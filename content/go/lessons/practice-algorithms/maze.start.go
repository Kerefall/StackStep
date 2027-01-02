package main

func exitSteps(grid []string) int {
	return len(grid) + len(grid[0]) - 2
}
