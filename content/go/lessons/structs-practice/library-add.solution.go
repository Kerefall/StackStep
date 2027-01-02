package main

import (
	"errors"
	"slices"
)

type Book struct {
	Title  string
	Reader string
}

func lend(books map[int]*Book, id int, reader string) error {
	b, ok := books[id]
	if !ok {
		return errors.New("книга не найдена")
	}
	if b.Reader != "" {
		return errors.New("книга уже выдана")
	}
	b.Reader = reader
	return nil
}

func onHands(books map[int]*Book, reader string) []string {
	var titles []string
	for _, b := range books {
		if b.Reader == reader {
			titles = append(titles, b.Title)
		}
	}
	slices.Sort(titles)
	return titles
}
