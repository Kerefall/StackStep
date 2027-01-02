Группировать можно и по вычисленному значению. Заказы по месяцам:

```sql
SELECT STRFTIME('%Y-%m', created_at) AS month,
       COUNT(*) AS orders_count
FROM orders
GROUP BY STRFTIME('%Y-%m', created_at)
ORDER BY month;
```

| month | orders_count |
|---|---|
| 2024-01 | 2 |
| 2024-02 | 3 |
| 2024-03 | 4 |
| 2024-04 | 2 |
| 2024-05 | 3 |
| 2024-06 | 4 |

SQLite и PostgreSQL позволяют сослаться на псевдоним: `GROUP BY month`. В других СУБД это может не работать, поэтому в переносимом коде выражение повторяют.
