Бывает и наоборот: данные пришли широкими, например «товар, цена, остаток» в отдельных столбцах, а нужен длинный список «товар, показатель, значение». Такой разворот называют **unpivot**. Его делает `UNION ALL`, по одному запросу на столбец:

```sql
SELECT id, 'price' AS metric, price AS value
FROM products WHERE id IN (1, 2)
UNION ALL
SELECT id, 'stock', stock
FROM products WHERE id IN (1, 2)
ORDER BY id, metric;
```

| id | metric | value |
|---|---|---|
| 1 | price | 450 |
| 1 | stock | 120 |
| 2 | price | 390 |
| 2 | stock | 80 |

Длинный вид удобен для графиков и для агрегатов: чтобы сложить двенадцать столбцов-месяцев, пришлось бы перечислять их все, а в длинном виде хватает одной `SUM`.

В SQL Server и Oracle есть оператор `UNPIVOT`, в PostgreSQL тот же приём записывают короче через `CROSS JOIN LATERAL (VALUES …)`.
