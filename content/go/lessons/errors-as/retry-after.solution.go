package main

import "errors"

type RetryError struct{ After int }

func (e *RetryError) Error() string { return "повторите позже" }

func waitTime(err error) int {
	if err == nil {
		return 0
	}
	var retry *RetryError
	if errors.As(err, &retry) {
		return retry.After
	}
	return -1
}
