package main

type Track struct {
	Title   string
	Seconds int
}

func (t Track) Length() string {
	return ""
}
