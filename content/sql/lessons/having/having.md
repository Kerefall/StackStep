Найдём товары, которых продано не меньше пяти штук. Количество известно только после группировки, а `WHERE` работает до неё. Поэтому `WHERE SUM(quantity) >= 5` закончится ошибкой:

```sql
SELECT product_id, SUM(quantity) AS units
FROM order_items
WHERE SUM(quantity) >= 5
GROUP BY product_id;
```

```text
misuse of aggregate: SUM()
```

Сообщение говорит о неправильном использовании агрегата. Для условий на группы есть отдельная часть запроса, `HAVING`:

```sql
SELECT product_id, SUM(quantity) AS units
FROM order_items
GROUP BY product_id
HAVING SUM(quantity) >= 5
ORDER BY units DESC, product_id;
```

| product_id | units |
|---|---|
| 1 | 15 |
| 2 | 12 |
| 8 | 6 |

`WHERE` отбирает **строки** до группировки, `HAVING` — **группы** после неё.
