package main

import "encoding/json"

type Product struct {
	Title    string `json:"title"`
	Price    int    `json:"price"`
	OldPrice int    `json:"old_price,omitempty"`
}

func encode(p Product) string {
	data, err := json.Marshal(p)
	if err != nil {
		return ""
	}
	return string(data)
}
