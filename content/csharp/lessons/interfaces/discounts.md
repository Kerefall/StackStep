Дан интерфейс `IDiscount`. Напишите:

- `PercentDiscount(int percent)` — снижает цену на процент;
- `FixedDiscount(int sum)` — вычитает сумму, но цена не становится отрицательной;
- `Checkout.Pay(int price, List<IDiscount> discounts)` — применяет скидки по очереди.

Цена 1000, скидки 10% и 200 рублей → `700`.
