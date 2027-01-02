package main

import "encoding/json"

type Event struct {
	Name  string
	Kind  string
	Count int
}

func parseEvent(data []byte) (Event, error) {
	var e Event
	err := json.Unmarshal(data, &e)
	return e, err
}
