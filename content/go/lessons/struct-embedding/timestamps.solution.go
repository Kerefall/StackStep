package main

type Audit struct {
	Changes int
}

func (a *Audit) Touch() { a.Changes++ }

type Note struct {
	Audit
	Text string
}

func (n *Note) SetText(text string) {
	if n.Text == text {
		return
	}
	n.Text = text
	n.Touch()
}
