package main

import "errors"

var ErrNotFound = errors.New("ссылка не найдена")

type link struct {
	url    string
	visits int
}

type Store struct {
	links map[int]*link
}

func NewStore() *Store {
	return &Store{links: make(map[int]*link)}
}

func (s *Store) Add(url string) int {
	return 0
}

func (s *Store) Visit(id int) (string, error) {
	return "", nil
}

func (s *Store) Visits(id int) (int, error) {
	return 0, nil
}
