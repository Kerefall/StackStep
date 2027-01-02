Новое значение можно взять подзапросом. Поставим текущую цену в позиции ещё не отправленных заказов:

```sql
UPDATE order_items
SET price = (SELECT p.price FROM products AS p
             WHERE p.id = order_items.product_id)
WHERE order_id IN (SELECT id FROM orders WHERE status = 'new');
```

Если подзапрос ничего не найдёт, столбец получит `NULL`. Поэтому `WHERE` должен отбирать только те строки, для которых значение есть.

В PostgreSQL и SQLite (с версии 3.33) то же пишут короче:

```sql
UPDATE order_items
SET price = p.price
FROM products AS p
WHERE p.id = order_items.product_id;
```
