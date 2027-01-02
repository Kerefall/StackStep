package main

type Handler func(path string) string
type Middleware func(Handler) Handler

func chain(h Handler, ms ...Middleware) Handler {
	return h
}

func onlyPrefix(prefix string) Middleware {
	return func(next Handler) Handler {
		return next
	}
}
