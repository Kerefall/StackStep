package main

import (
	"errors"
	"unicode/utf8"
)

func newRule(minLen int, next func(string) error) func(string) error {
	return func(s string) error {
		if utf8.RuneCountInString(s) < minLen {
			return errors.New("слишком коротко")
		}
		if next != nil {
			return next(s)
		}
		return nil
	}
}
