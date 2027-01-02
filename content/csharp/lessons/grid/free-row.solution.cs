public static class Hall
{
    public static int FreeRow(int[,] seats)
    {
        for (int row = 0; row < seats.GetLength(0); row++)
        {
            bool free = true;
            for (int col = 0; col < seats.GetLength(1); col++)
            {
                if (seats[row, col] == 1)
                {
                    free = false;
                }
            }
            if (free)
            {
                return row + 1;
            }
        }
        return 0;
    }
}
