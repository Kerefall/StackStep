package main

import "strings"

func match(pattern, path string) (map[string]string, bool) {
	want := strings.Split(pattern, "/")
	got := strings.Split(path, "/")
	if len(want) != len(got) {
		return nil, false
	}
	params := make(map[string]string)
	for i, p := range want {
		if strings.HasPrefix(p, "{") && strings.HasSuffix(p, "}") {
			if got[i] == "" {
				return nil, false
			}
			params[p[1:len(p)-1]] = got[i]
			continue
		}
		if p != got[i] {
			return nil, false
		}
	}
	return params, true
}
