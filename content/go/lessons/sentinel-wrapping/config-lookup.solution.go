package main

import (
	"errors"
	"fmt"
)

var (
	ErrMissing = errors.New("не задана")
	ErrEmpty   = errors.New("пустое значение")
)

func getSetting(cfg map[string]string, key string) (string, error) {
	v, ok := cfg[key]
	if !ok {
		return "", fmt.Errorf("настройка %q: %w", key, ErrMissing)
	}
	if v == "" {
		return "", fmt.Errorf("настройка %q: %w", key, ErrEmpty)
	}
	return v, nil
}
