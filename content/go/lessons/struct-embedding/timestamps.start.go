package main

type Audit struct {
	Changes int
}

func (a *Audit) Touch() { a.Changes++ }

type Note struct {
	Audit Audit
	Text  string
}

func (n *Note) SetText(text string) {
	n.Text = text
}
