package main

import "errors"

var (
	ErrBadURL   = errors.New("неверный адрес")
	ErrNotFound = errors.New("ссылка не найдена")
)

type Store interface {
	Save(code, url string) error
	Load(code string) (string, error)
}

type Service struct {
	store Store
	known map[string]string // адрес -> код
}

func NewService(store Store) *Service {
	return &Service{store: store, known: make(map[string]string)}
}

func (s *Service) Shorten(url string) (string, error) {
	return "", nil
}

func (s *Service) Resolve(code string) (string, error) {
	return s.store.Load(code)
}
