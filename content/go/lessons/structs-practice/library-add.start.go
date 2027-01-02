package main

type Book struct {
	Title  string
	Reader string
}

func lend(books map[int]*Book, id int, reader string) error {
	books[id].Reader = reader
	return nil
}

func onHands(books map[int]*Book, reader string) []string {
	return nil
}
