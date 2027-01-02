package main

import "maps"

type Model struct {
	Items  []string
	Cursor int
	Done   map[int]bool
}

func update(m Model, key string) Model {
	switch key {
	case "down":
		if m.Cursor < len(m.Items)-1 {
			m.Cursor++
		}
	case "up":
		if m.Cursor > 0 {
			m.Cursor--
		}
	case "space":
		if len(m.Items) == 0 {
			return m
		}
		done := maps.Clone(m.Done)
		if done == nil {
			done = make(map[int]bool)
		}
		done[m.Cursor] = !done[m.Cursor]
		m.Done = done
	}
	return m
}
