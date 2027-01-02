`INTERSECT` оставляет строки, которые есть в **обоих** результатах. Кто заказывал и зимой, и весной?

```sql
SELECT customer_id FROM orders
WHERE created_at >= '2024-01-01' AND created_at < '2024-03-01'
INTERSECT
SELECT customer_id FROM orders
WHERE created_at >= '2024-03-01' AND created_at < '2024-06-01'
ORDER BY customer_id;
```

| customer_id |
|---|
| 1 |
| 2 |
| 5 |

Одним `WHERE` этого не выразить: строка — это один заказ, и его дата не может относиться к двум сезонам сразу.

Строки сравниваются целиком, по всем столбцам, а повторы убираются. Два `NULL` здесь считаются одинаковыми.
