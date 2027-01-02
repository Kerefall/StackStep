package main

import "strings"

type Handler func(path string) string
type Middleware func(Handler) Handler

func chain(h Handler, ms ...Middleware) Handler {
	for i := len(ms) - 1; i >= 0; i-- {
		h = ms[i](h)
	}
	return h
}

func onlyPrefix(prefix string) Middleware {
	return func(next Handler) Handler {
		return func(path string) string {
			if !strings.HasPrefix(path, prefix) {
				return "403"
			}
			return next(path)
		}
	}
}
