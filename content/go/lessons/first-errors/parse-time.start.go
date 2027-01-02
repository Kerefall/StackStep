package main

import "errors"

func parseClock(s string) (int, error) {
	if len(s) != 5 {
		return 0, errors.New("нужен формат ЧЧ:ММ")
	}
	return 0, nil
}
