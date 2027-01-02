package main

func common(a, b []string) []string {
	inB := make(map[string]bool, len(b))
	for _, name := range b {
		inB[name] = true
	}

	var result []string
	for _, name := range a {
		if inB[name] {
			result = append(result, name)
			delete(inB, name)
		}
	}
	return result
}
