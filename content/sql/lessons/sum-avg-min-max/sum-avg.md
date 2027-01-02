```sql
SELECT SUM(stock) AS items,
       MIN(price) AS cheapest,
       MAX(price) AS most_expensive,
       ROUND(AVG(price), 2) AS average_price
FROM products;
```

| items | cheapest | most_expensive | average_price |
|---|---|---|---|
| 862 | 390 | 6900 | 2372.86 |

Несколько агрегатов в одном запросе считаются по одному и тому же набору строк. Внутри может стоять выражение: `SUM(price * stock)` сначала умножит в каждой строке, потом сложит.

`MIN` и `MAX` работают и с текстом, и с датами: `MAX(created_at)` — дата последнего заказа.

`AVG` возвращает дробное число даже для целого столбца. Если считать среднее вручную, помните о целочисленном делении: `SUM(x) * 1.0 / COUNT(x)`.
