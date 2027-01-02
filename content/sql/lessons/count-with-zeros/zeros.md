Сколько заказов у каждого покупателя, считая тех, у кого их нет?

```sql
SELECT c.id, c.name,
       COUNT(*) AS wrong_count,
       COUNT(o.id) AS orders_count
FROM customers AS c
LEFT JOIN orders AS o ON o.customer_id = c.id
WHERE c.id IN (1, 7, 8)
GROUP BY c.id, c.name
ORDER BY c.id;
```

| id | name | wrong_count | orders_count |
|---|---|---|---|
| 1 | Анна Крылова | 4 | 4 |
| 7 | Анна Крылова | 1 | 0 |
| 8 | Жанна Седова | 1 | 0 |

`COUNT(*)` считает строки. Строка у Анны из Твери есть, хоть и без заказа, поэтому вышла единица. `COUNT(o.id)` пропускает `NULL` и даёт честный ноль.

С суммами другая тонкость: сумма одних `NULL` — это `NULL`. Пишите `COALESCE(SUM(…), 0)`.
