package main

type Notifier interface {
	Message(text string) string
}

type SMS struct {
	Phone string
}

func (s SMS) Message(text string) string { return text }

type Push struct{}

func (p Push) Message(text string) string { return text }

func broadcast(list []Notifier, text string) []string {
	return nil
}
