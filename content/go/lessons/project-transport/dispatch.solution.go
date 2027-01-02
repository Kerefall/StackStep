package main

import (
	"encoding/json"
	"errors"
	"strings"
)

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

func fail(err error) Response {
	switch {
	case errors.Is(err, ErrBadURL):
		return Response{Status: 400}
	case errors.Is(err, ErrNotFound):
		return Response{Status: 404}
	}
	return Response{Status: 500}
}

func create(l Links, body string) Response {
	var in struct {
		URL string `json:"url"`
	}
	if err := json.Unmarshal([]byte(body), &in); err != nil {
		return Response{Status: 400}
	}
	code, err := l.Shorten(in.URL)
	if err != nil {
		return fail(err)
	}
	data, err := json.Marshal(map[string]string{"code": code})
	if err != nil {
		return fail(err)
	}
	return Response{Status: 201, Body: string(data)}
}

func handle(l Links, method, path, body string) Response {
	if method == "POST" && path == "/links" {
		return create(l, body)
	}
	code := strings.TrimPrefix(path, "/")
	if method != "GET" || code == "" || strings.Contains(code, "/") {
		return Response{Status: 404}
	}
	url, err := l.Resolve(code)
	if err != nil {
		return fail(err)
	}
	return Response{Status: 302, Location: url}
}
