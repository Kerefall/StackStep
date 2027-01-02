package main

func served(events []string) []string {
	queue, result := []string{}, []string{}
	for _, e := range events {
		if e != "-" {
			queue = append(queue, e[1:])
		} else if len(queue) > 0 {
			result = append(result, queue[0])
			queue = queue[1:]
		}
	}
	return result
}
