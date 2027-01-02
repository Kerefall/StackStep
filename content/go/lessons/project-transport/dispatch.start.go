package main

import "errors"

var (
	ErrBadURL   = errors.New("неверный адрес")
	ErrNotFound = errors.New("ссылка не найдена")
)

type Links interface {
	Shorten(url string) (string, error)
	Resolve(code string) (string, error)
}

type Response struct {
	Status   int
	Body     string
	Location string
}

func handle(l Links, method, path, body string) Response {
	return Response{Status: 200}
}
