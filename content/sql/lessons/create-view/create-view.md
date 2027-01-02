CTE живёт один запрос. Если запрос нужен постоянно, его сохраняют в базе как **представление**:

```sql
CREATE VIEW order_totals AS
SELECT o.id, o.customer_id, o.status,
       SUM(i.quantity * i.price) AS total
FROM orders AS o
JOIN order_items AS i ON i.order_id = o.id
GROUP BY o.id, o.customer_id, o.status;

SELECT id, total
FROM order_totals
WHERE total > 6000
ORDER BY id;
```

| id | total |
|---|---|
| 109 | 6900 |
| 111 | 10180 |

Дальше к `order_totals` обращаются как к таблице: соединяют, отбирают, группируют.

Но данных в представлении нет, хранится только текст запроса. Каждое обращение выполняет его заново, поэтому ответ всегда свежий. По той же причине представление само по себе ничего не ускоряет.
