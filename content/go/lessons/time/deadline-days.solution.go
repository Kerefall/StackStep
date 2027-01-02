package main

import "time"

func daysLeft(today, due string) (int, error) {
	from, err := time.Parse(time.DateOnly, today)
	if err != nil {
		return 0, err
	}
	to, err := time.Parse(time.DateOnly, due)
	if err != nil {
		return 0, err
	}
	return int(to.Sub(from).Hours() / 24), nil
}
