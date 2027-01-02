public static class Warehouse
{
    public static int MaxParcels(int[,] grid)
    {
        int[] best = new int[grid.GetLength(1)];
        for (int r = 0; r < grid.GetLength(0); r++)
        {
            int left = 0;
            for (int c = 0; c < best.Length; c++)
            {
                left = best[c] = grid[r, c] + Math.Max(left, best[c]);
            }
        }
        return best[^1];
    }
}
