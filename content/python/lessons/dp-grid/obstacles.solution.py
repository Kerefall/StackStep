def count_paths(grid):
    row = [0] * len(grid[0])
    row[0] = 1
    for line in grid:
        for c, cell in enumerate(line):
            if cell == "#":
                row[c] = 0
            elif c > 0:
                row[c] += row[c - 1]
    return row[-1]
