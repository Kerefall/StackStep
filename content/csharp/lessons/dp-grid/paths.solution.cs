public static class Warehouse
{
    public static long Paths(int[,] grid)
    {
        long[] row = new long[grid.GetLength(1)];
        row[0] = 1;
        for (int r = 0; r < grid.GetLength(0); r++)
        {
            for (int c = 0; c < row.Length; c++)
            {
                if (grid[r, c] == 1)
                {
                    row[c] = 0;
                }
                else if (c > 0)
                {
                    row[c] += row[c - 1];
                }
            }
        }
        return row[^1];
    }
}
