rows, cols = map(int, input().split())
board = []
for i in range(rows):
    board.append(["."] * cols)
board[0][0] = "X"
for row in board:
    print("".join(row))
