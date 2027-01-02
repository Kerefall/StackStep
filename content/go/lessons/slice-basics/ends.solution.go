package main

func ends(names []string) []string {
	if len(names) == 0 {
		return nil
	}
	return []string{names[0], names[len(names)-1]}
}
