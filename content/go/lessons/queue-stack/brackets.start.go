package main

func balanced(s string) bool {
	count := 0
	for _, r := range s {
		switch r {
		case '(', '[', '{':
			count++
		case ')', ']', '}':
			count--
		}
	}
	return count == 0
}
