package main

import (
	"errors"
	"fmt"
	"strings"
)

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
	if !strings.HasPrefix(url, "http://") && !strings.HasPrefix(url, "https://") {
		return "", ErrBadURL
	}
	if code, ok := s.known[url]; ok {
		return code, nil
	}
	code := fmt.Sprintf("c%d", len(s.known)+1)
	if err := s.store.Save(code, url); err != nil {
		return "", fmt.Errorf("сохранение: %w", err)
	}
	s.known[url] = code
	return code, nil
}

func (s *Service) Resolve(code string) (string, error) {
	url, err := s.store.Load(code)
	if err != nil {
		return "", fmt.Errorf("код %q: %w", code, err)
	}
	return url, nil
}
