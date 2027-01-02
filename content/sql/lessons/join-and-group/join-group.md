Соединение относится к `FROM`, то есть выполняется раньше отбора и группировки. К его результату применимо всё, что вы уже знаете:

```sql
SELECT c.city, COUNT(*) AS orders_count
FROM orders AS o
JOIN customers AS c ON c.id = o.customer_id
WHERE o.status <> 'cancelled'
GROUP BY c.city
ORDER BY orders_count DESC, c.city;
```

| city | orders_count |
|---|---|
| Москва | 7 |
| Казань | 5 |
| Самара | 3 |
| NULL | 1 |

Здесь одна строка — по-прежнему заказ: у заказа ровно один покупатель, и соединение ничего не размножило. Поэтому `COUNT(*)` верен.

Если присоединить ещё и `order_items`, строка станет позицией, и тот же `COUNT(*)` завысит ответ. Присоединяйте только те таблицы, которые действительно нужны.
