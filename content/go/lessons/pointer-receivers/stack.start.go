package main

type History struct {
	actions []string
}

func (h History) Push(action string) {
	h.actions = append(h.actions, action)
}

func (h History) Undo() (string, bool) {
	return "", false
}
