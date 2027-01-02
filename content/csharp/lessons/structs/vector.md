Объявите `readonly record struct Position(int X, int Y)` с методами:

- `Move(int dx, int dy)` — новая позиция;
- `StepsTo(Position other)` — число шагов, если ходить только по горизонтали и вертикали.

`new Position(1, 1).StepsTo(new Position(4, -1))` → `5`. Модуль числа даёт `Math.Abs`.
