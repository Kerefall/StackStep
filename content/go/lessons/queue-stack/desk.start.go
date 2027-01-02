package main

func served(events []string) []string {
	result := []string{}
	for _, e := range events {
		if e != "-" {
			result = append(result, e[1:])
		}
	}
	return result
}
