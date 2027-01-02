package main

func newRule(minLen int, next func(string) error) func(string) error {
	return func(s string) error {
		return nil
	}
}
