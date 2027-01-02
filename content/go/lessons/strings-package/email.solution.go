package main

import (
	"fmt"
	"strings"
)

func main() {
	var email string
	fmt.Scan(&email)

	at := strings.Index(email, "@")
	fmt.Println(strings.ToLower(email[at+1:]))
}
