def count_islands(grid):
    return sum(line.count("#") for line in grid)
