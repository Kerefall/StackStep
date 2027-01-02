package main

import "regexp"

var phoneRe = regexp.MustCompile(`\+7 (\d{3}) (\d{3})-(\d{2})-(\d{2})`)

func phones(text string) []string {
	var out []string
	for _, m := range phoneRe.FindAllStringSubmatch(text, -1) {
		out = append(out, "+7"+m[1]+m[2]+m[3]+m[4])
	}
	return out
}
