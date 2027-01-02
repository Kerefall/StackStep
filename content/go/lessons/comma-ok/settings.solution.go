package main

func volume(settings map[string]int) int {
	if v, ok := settings["volume"]; ok {
		return v
	}
	return 50
}
