Коррелированные подзапросы в `SELECT` могут выполняться для каждой строки. Три подзапроса на 10 000 покупателей — это до 30 000 маленьких запросов:

```sql
SELECT c.id,
  (SELECT COUNT(*) FROM orders o WHERE o.customer_id = c.id),
  (SELECT MIN(created_at) FROM orders o WHERE o.customer_id = c.id),
  (SELECT MAX(created_at) FROM orders o WHERE o.customer_id = c.id)
FROM customers c;
```

Одно соединение с группировкой считает всё за один проход: `LEFT JOIN orders` и `COUNT(o.id)`, `MIN`, `MAX` рядом. Сравнение со средним по группе часто заменяет оконная функция.

Но это не закон. Для одного покупателя подзапрос с индексом быстр, а простой подзапрос планировщик нередко сам превращает в соединение. `EXISTS` заменять на `JOIN` с `DISTINCT` обычно вредно. Решает план и измерение.
