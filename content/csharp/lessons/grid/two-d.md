Для таблиц есть двумерный массив. Тип пишут с запятой: `int[,]`. Первый индекс — строка, второй — столбец:

```csharp
int[,] seats =
{
    { 1, 0, 1 },
    { 0, 0, 1 }
};

Console.WriteLine(seats[0, 2]);
Console.WriteLine(seats.GetLength(0));
Console.WriteLine(seats.GetLength(1));

int taken = 0;
for (int row = 0; row < seats.GetLength(0); row++)
{
    for (int col = 0; col < seats.GetLength(1); col++)
    {
        taken += seats[row, col];
    }
}
Console.WriteLine(taken);
```

Вывод:

```text
1
2
3
3
```

`GetLength(0)` — число строк, `GetLength(1)` — число столбцов. `Length` у такого массива вернёт общее число ячеек, здесь 6.

Есть и другой вид таблицы: `int[][]`, массив массивов. В нём строки могут быть разной длины, а обращаются к ячейке двумя парами скобок: `a[row][col]`.
