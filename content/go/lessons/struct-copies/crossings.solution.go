package main

type Point struct{ X, Y int }

func revisits(path string) bool {
	var p Point
	seen := map[Point]bool{p: true}
	for _, c := range path {
		switch c {
		case 'U':
			p.Y++
		case 'D':
			p.Y--
		case 'R':
			p.X++
		case 'L':
			p.X--
		}
		if seen[p] {
			return true
		}
		seen[p] = true
	}
	return false
}
