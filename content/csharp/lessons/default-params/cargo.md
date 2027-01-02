В классе `Cargo` напишите метод `Cost(int kg, int perKg = 20, bool fragile = false)`. Он возвращает `kg * perKg`, а для хрупкого груза прибавляет 500.

- `Cargo.Cost(10)` → `200`
- `Cargo.Cost(10, 30)` → `300`
- `Cargo.Cost(10, fragile: true)` → `700`
