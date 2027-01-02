package main

import "errors"

const alphabet = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

var ErrBadURL = errors.New("неверный адрес")

func encode(id int) string {
	return string(alphabet[id%62])
}

func checkURL(s string) error {
	return nil
}
