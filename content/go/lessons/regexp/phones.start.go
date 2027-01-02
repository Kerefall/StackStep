package main

import "regexp"

var phoneRe = regexp.MustCompile(`\d+`)

func phones(text string) []string {
	return phoneRe.FindAllString(text, -1)
}
