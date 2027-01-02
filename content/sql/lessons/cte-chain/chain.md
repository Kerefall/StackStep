После `WITH` можно описать несколько CTE через запятую. Каждый следующий видит предыдущие:

```sql
WITH paid_orders AS (
  SELECT id, customer_id FROM orders
  WHERE status = 'delivered'
),
customer_totals AS (
  SELECT o.customer_id, SUM(i.quantity * i.price) AS total
  FROM paid_orders AS o
  JOIN order_items AS i ON i.order_id = o.id
  GROUP BY o.customer_id
)
SELECT c.name, t.total
FROM customer_totals AS t
JOIN customers AS c ON c.id = t.customer_id
ORDER BY t.total DESC
LIMIT 2;
```

| name | total |
|---|---|
| Анна Крылова | 11650 |
| Кира Уварова | 10180 |

Каждый шаг делает одно дело и называется по смыслу. Если итог неверен, замените последний запрос на `SELECT * FROM paid_orders` и проверьте шаги по очереди.

Слово `WITH` пишут один раз, после последнего CTE запятой нет.
