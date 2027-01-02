package main

type Model struct {
	Items  []string
	Cursor int
	Done   map[int]bool
}

func update(m Model, key string) Model {
	switch key {
	case "down":
		m.Cursor++
	case "up":
		m.Cursor--
	}
	return m
}
