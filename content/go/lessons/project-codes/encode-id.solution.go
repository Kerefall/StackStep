package main

import (
	"errors"
	"slices"
	"strings"
)

const alphabet = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

var ErrBadURL = errors.New("неверный адрес")

func encode(id int) string {
	if id == 0 {
		return alphabet[:1]
	}
	var code []byte
	for id > 0 {
		code = append(code, alphabet[id%62])
		id /= 62
	}
	slices.Reverse(code)
	return string(code)
}

func checkURL(s string) error {
	rest, ok := strings.CutPrefix(s, "https://")
	if !ok {
		rest, ok = strings.CutPrefix(s, "http://")
	}
	if !ok || rest == "" || strings.Contains(s, " ") {
		return ErrBadURL
	}
	return nil
}
