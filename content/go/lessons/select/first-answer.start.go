package main

import "time"

func waitFor(ch <-chan string, timeout <-chan time.Time) (string, error) {
	return <-ch, nil
}
