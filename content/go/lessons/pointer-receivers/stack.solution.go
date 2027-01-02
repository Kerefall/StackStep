package main

type History struct {
	actions []string
}

func (h *History) Push(action string) {
	h.actions = append(h.actions, action)
}

func (h *History) Undo() (string, bool) {
	if len(h.actions) == 0 {
		return "", false
	}
	last := len(h.actions) - 1
	action := h.actions[last]
	h.actions = h.actions[:last]
	return action, true
}
