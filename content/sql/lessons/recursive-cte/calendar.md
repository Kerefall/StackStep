Группировка заказов по дням не покажет дни без заказов. Рекурсия строит полный список дат, а к нему через `LEFT JOIN` присоединяют данные:

```sql
WITH RECURSIVE days AS (
  SELECT '2024-06-10' AS d
  UNION ALL
  SELECT DATE(d, '+1 day') FROM days WHERE d < '2024-06-14'
)
SELECT days.d, COUNT(o.id) AS orders_count
FROM days
LEFT JOIN orders AS o ON o.created_at = days.d
GROUP BY days.d
ORDER BY days.d;
```

| d | orders_count |
|---|---|
| 2024-06-10 | 1 |
| 2024-06-11 | 1 |
| 2024-06-12 | 0 |
| 2024-06-13 | 0 |
| 2024-06-14 | 2 |

В PostgreSQL список дат проще получить функцией `generate_series`.
