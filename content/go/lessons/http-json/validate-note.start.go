package main

func handleNote(body []byte) (status int, response string) {
	return 200, string(body)
}
