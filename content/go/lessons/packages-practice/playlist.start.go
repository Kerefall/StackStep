package main

type Playlist struct {
	max    int
	titles []string
}

func NewPlaylist(max int) (*Playlist, error) {
	return &Playlist{max: max}, nil
}

func (p *Playlist) Add(title string) bool {
	p.titles = append(p.titles, title)
	return true
}

func (p *Playlist) Titles() []string {
	return p.titles
}
