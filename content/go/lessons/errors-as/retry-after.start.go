package main

type RetryError struct{ After int }

func (e *RetryError) Error() string { return "повторите позже" }

func waitTime(err error) int {
	if e, ok := err.(*RetryError); ok {
		return e.After
	}
	return -1
}
