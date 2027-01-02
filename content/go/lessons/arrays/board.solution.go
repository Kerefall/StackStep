package main

func move(board [9]rune, pos int, mark rune) ([9]rune, bool) {
	if pos < 0 || pos >= len(board) || board[pos] != '.' {
		return board, false
	}
	board[pos] = mark
	return board, true
}
