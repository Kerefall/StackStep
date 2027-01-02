package main

func rotate(names []string, k int) []string {
	n := len(names)
	if n == 0 {
		return nil
	}
	k %= n
	result := make([]string, 0, n)
	result = append(result, names[k:]...)
	result = append(result, names[:k]...)
	return result
}
