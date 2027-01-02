def max_parcels(grid):
    return sum(grid[0]) + sum(row[-1] for row in grid[1:])
