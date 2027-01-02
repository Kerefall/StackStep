package main

type Notifier interface {
	Message(text string) string
}

type SMS struct {
	Phone string
}

func (s SMS) Message(text string) string {
	return "смс на " + s.Phone + ": " + text
}

type Push struct{}

func (p Push) Message(text string) string {
	return "push: " + text
}

func broadcast(list []Notifier, text string) []string {
	var out []string
	for _, n := range list {
		out = append(out, n.Message(text))
	}
	return out
}
