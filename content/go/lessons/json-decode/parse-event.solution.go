package main

import (
	"encoding/json"
	"errors"
)

type Event struct {
	Name  string
	Kind  string
	Count int
}

func parseEvent(data []byte) (Event, error) {
	var raw struct {
		User struct {
			Name string `json:"name"`
		} `json:"user"`
		Kind  string `json:"kind"`
		Count int    `json:"count"`
	}
	raw.Count = 1
	if err := json.Unmarshal(data, &raw); err != nil {
		return Event{}, err
	}
	if raw.Kind == "" {
		return Event{}, errors.New("не указан kind")
	}
	return Event{Name: raw.User.Name, Kind: raw.Kind, Count: raw.Count}, nil
}
