package main

import (
	"errors"
	"time"
)

func waitFor(ch <-chan string, timeout <-chan time.Time) (string, error) {
	select {
	case s, ok := <-ch:
		if !ok {
			return "", errors.New("канал закрыт")
		}
		return s, nil
	case <-timeout:
		return "", errors.New("время вышло")
	}
}
