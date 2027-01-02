def count_islands(grid):
    land = {(r, c) for r, line in enumerate(grid) for c, cell in enumerate(line) if cell == "#"}
    count = 0
    while land:
        count += 1
        stack = [land.pop()]
        while stack:
            r, c = stack.pop()
            for near in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if near in land:
                    land.remove(near)
                    stack.append(near)
    return count
