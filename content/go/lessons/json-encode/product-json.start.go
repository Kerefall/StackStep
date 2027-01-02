package main

import "encoding/json"

type Product struct {
	Title    string
	Price    int
	OldPrice int
}

func encode(p Product) string {
	data, err := json.Marshal(p)
	if err != nil {
		return ""
	}
	return string(data)
}
