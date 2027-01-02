package main

import (
	"errors"
	"slices"
)

type Playlist struct {
	max    int
	titles []string
}

func NewPlaylist(max int) (*Playlist, error) {
	if max < 1 {
		return nil, errors.New("размер плейлиста должен быть положительным")
	}
	return &Playlist{max: max}, nil
}

func (p *Playlist) Add(title string) bool {
	if title == "" || len(p.titles) >= p.max || slices.Contains(p.titles, title) {
		return false
	}
	p.titles = append(p.titles, title)
	return true
}

func (p *Playlist) Titles() []string {
	return slices.Clone(p.titles)
}
