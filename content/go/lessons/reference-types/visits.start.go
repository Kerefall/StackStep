package main

type Visitor struct {
	Count int
}

func track(log map[string]*Visitor, name string) {
	log[name].Count++
}
