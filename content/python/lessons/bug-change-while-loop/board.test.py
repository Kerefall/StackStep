def t0():
    board = make_board(3, 2)
    board[0][0] = "X"
    assert_equal(board, [["X", "."], [".", "."], [".", "."]])


test("меняется одна клетка", t0)

def t1():
    assert_equal(make_board(2, 3), [[".", ".", "."], [".", ".", "."]])


test("размер", t1)
