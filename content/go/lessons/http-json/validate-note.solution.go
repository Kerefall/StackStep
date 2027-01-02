package main

import (
	"encoding/json"
	"strings"
)

func toJSON(v any) string {
	data, err := json.Marshal(v)
	if err != nil {
		return ""
	}
	return string(data)
}

func handleNote(body []byte) (status int, response string) {
	var n struct {
		Text string `json:"text"`
	}
	if err := json.Unmarshal(body, &n); err != nil {
		return 400, toJSON(map[string]string{"error": "неверный JSON"})
	}
	n.Text = strings.TrimSpace(n.Text)
	if n.Text == "" {
		return 422, toJSON(map[string]string{"error": "пустой текст"})
	}
	return 201, toJSON(n)
}
