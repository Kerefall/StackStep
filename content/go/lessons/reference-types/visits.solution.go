package main

type Visitor struct {
	Count int
}

func track(log map[string]*Visitor, name string) {
	v, ok := log[name]
	if !ok {
		v = &Visitor{}
		log[name] = v
	}
	v.Count++
}
