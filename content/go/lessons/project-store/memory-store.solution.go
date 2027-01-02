package main

import (
	"errors"
	"sync"
)

var ErrNotFound = errors.New("ссылка не найдена")

type link struct {
	url    string
	visits int
}

type Store struct {
	mu    sync.Mutex
	links map[int]*link
}

func NewStore() *Store {
	return &Store{links: make(map[int]*link)}
}

func (s *Store) Add(url string) int {
	s.mu.Lock()
	defer s.mu.Unlock()
	id := len(s.links) + 1
	s.links[id] = &link{url: url}
	return id
}

func (s *Store) Visit(id int) (string, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	l, ok := s.links[id]
	if !ok {
		return "", ErrNotFound
	}
	l.visits++
	return l.url, nil
}

func (s *Store) Visits(id int) (int, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	l, ok := s.links[id]
	if !ok {
		return 0, ErrNotFound
	}
	return l.visits, nil
}
