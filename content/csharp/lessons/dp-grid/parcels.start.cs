public static class Warehouse
{
    public static int MaxParcels(int[,] grid)
    {
        int total = 0;
        for (int c = 0; c < grid.GetLength(1); c++)
        {
            total += grid[0, c];
        }
        for (int r = 1; r < grid.GetLength(0); r++)
        {
            total += grid[r, grid.GetLength(1) - 1];
        }
        return total;
    }
}
