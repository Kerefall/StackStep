Если ни одна строка не подошла, `COUNT` вернёт 0, а `SUM`, `AVG`, `MIN` и `MAX` — `NULL`:

```sql
SELECT COUNT(*) AS orders_count, MAX(created_at) AS last_order
FROM orders
WHERE customer_id = 7;
```

| orders_count | last_order |
|---|---|
| 0 | NULL |

Строка в ответе всё равно есть. Сумма пустого набора в SQL — это `NULL`, а не 0, поэтому в отчётах часто пишут `COALESCE(SUM(x), 0)`.
