def max_parcels(grid):
    best = [0] * len(grid[0])
    for line in grid:
        left = 0
        for c, value in enumerate(line):
            left = best[c] = value + max(left, best[c])
    return best[-1]
