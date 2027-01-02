package main

type Lazy struct {
	load func() string
}

func newLazy(load func() string) *Lazy {
	return &Lazy{load: load}
}

func (l *Lazy) Get() string {
	return l.load()
}
