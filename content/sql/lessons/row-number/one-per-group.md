Последний заказ каждого покупателя целиком, со статусом и промокодом? Пронумеруйте заказы от новых к старым и оставьте первые:

```sql
WITH ranked AS (
  SELECT customer_id, id, status,
         ROW_NUMBER() OVER (PARTITION BY customer_id
                            ORDER BY created_at DESC, id DESC) AS n
  FROM orders
)
SELECT customer_id, id, status
FROM ranked
WHERE n = 1
ORDER BY customer_id;
```

| customer_id | id | status |
|---|---|---|
| 1 | 114 | delivered |
| 2 | 117 | new |
| 3 | 115 | shipped |

*Показаны первые 3 из 9 строк.*

`MAX(created_at)` с `GROUP BY` дал бы только дату. Здесь доступны все столбцы строки.

Тем же приёмом убирают дубликаты: нумеруют одинаковые строки и оставляют первую.
