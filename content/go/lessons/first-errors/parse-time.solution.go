package main

import "errors"

func parseClock(s string) (int, error) {
	if len(s) != 5 || s[2] != ':' {
		return 0, errors.New("нужен формат ЧЧ:ММ")
	}
	for i := range 5 {
		if i != 2 && (s[i] < '0' || s[i] > '9') {
			return 0, errors.New("часы и минуты должны состоять из цифр")
		}
	}
	hours := int(s[0]-'0')*10 + int(s[1]-'0')
	minutes := int(s[3]-'0')*10 + int(s[4]-'0')
	if hours > 23 || minutes > 59 {
		return 0, errors.New("такого времени не бывает")
	}
	return hours*60 + minutes, nil
}
