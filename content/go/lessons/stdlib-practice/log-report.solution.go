package main

import (
	"bufio"
	"encoding/json"
	"io"
	"strings"
	"time"
)

type summary struct {
	Total  int    `json:"total"`
	Errors int    `json:"errors"`
	Span   string `json:"span"`
}

func summarize(r io.Reader) (string, error) {
	var s summary
	var first, last time.Time
	in := bufio.NewScanner(r)
	for in.Scan() {
		parts := strings.SplitN(in.Text(), " ", 3)
		if len(parts) < 3 {
			continue
		}
		at, err := time.Parse(time.RFC3339, parts[0])
		if err != nil {
			continue
		}
		if s.Total == 0 {
			first = at
		}
		last = at
		s.Total++
		if parts[1] == "ERROR" {
			s.Errors++
		}
	}
	if err := in.Err(); err != nil {
		return "", err
	}
	s.Span = last.Sub(first).String()
	data, err := json.Marshal(s)
	return string(data), err
}
