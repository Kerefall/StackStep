package main

import "fmt"

type Track struct {
	Title   string
	Seconds int
}

func (t Track) Length() string {
	return fmt.Sprintf("%d:%02d", t.Seconds/60, t.Seconds%60)
}
