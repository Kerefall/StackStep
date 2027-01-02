package main

import "errors"

var (
	ErrMissing = errors.New("не задана")
	ErrEmpty   = errors.New("пустое значение")
)

func getSetting(cfg map[string]string, key string) (string, error) {
	return cfg[key], nil
}
