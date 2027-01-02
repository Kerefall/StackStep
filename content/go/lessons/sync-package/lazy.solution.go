package main

import "sync"

type Lazy struct {
	once  sync.Once
	load  func() string
	value string
}

func newLazy(load func() string) *Lazy {
	return &Lazy{load: load}
}

func (l *Lazy) Get() string {
	l.once.Do(func() { l.value = l.load() })
	return l.value
}
