`LAG(x)` берёт значение из **предыдущей** строки окна, `LEAD(x)` — из **следующей**:

```sql
SELECT id, created_at,
       LAG(created_at)  OVER (ORDER BY created_at, id) AS previous,
       LEAD(created_at) OVER (ORDER BY created_at, id) AS next
FROM orders
WHERE customer_id = 1
ORDER BY created_at;
```

| id | created_at | previous | next |
|---|---|---|---|
| 101 | 2024-01-12 | NULL | 2024-02-03 |
| 103 | 2024-02-03 | 2024-01-12 | 2024-03-25 |
| 109 | 2024-03-25 | 2024-02-03 | 2024-05-30 |
| 114 | 2024-05-30 | 2024-03-25 | NULL |

У первой строки предыдущей нет, у последней нет следующей, поэтому там `NULL`. Второй аргумент задаёт расстояние, третий — замену для `NULL`: `LAG(x, 1, 0)`.

Без таких функций пришлось бы соединять таблицу с собой и искать «ближайший более ранний заказ».
