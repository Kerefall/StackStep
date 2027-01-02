package main

func volume(settings map[string]int) int {
	if settings["volume"] == 0 {
		return 50
	}
	return settings["volume"]
}
