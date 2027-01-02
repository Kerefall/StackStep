rows, cols = map(int, input().split())
board = [["."] * cols] * rows
board[0][0] = "X"
for row in board:
    print("".join(row))
