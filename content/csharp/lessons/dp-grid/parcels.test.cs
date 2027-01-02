await Check.Test("через середину", () => Check.Equal(21, Warehouse.MaxParcels(new[,] { { 1, 1, 1 }, { 9, 9, 1 }, { 1, 1, 1 } })));
await Check.Test("одна строка", () => Check.Equal(6, Warehouse.MaxParcels(new[,] { { 1, 2, 3 } })));
await Check.Test("один столбец", () => Check.Equal(9, Warehouse.MaxParcels(new[,] { { 4 }, { 5 } })));
await Check.Test("пустая клетка", () => Check.Equal(0, Warehouse.MaxParcels(new int[1, 1])));
await Check.Test("поле 200 на 200", () =>
{
    int[,] big = new int[200, 200];
    for (int r = 0; r < 200; r++)
    {
        for (int c = 0; c < 200; c++)
        {
            big[r, c] = 1;
        }
    }
    Check.Equal(399, Warehouse.MaxParcels(big));
});
