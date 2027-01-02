Перевод денег — это две команды: снять с одного счёта и добавить на другой. Если между ними пропадёт питание, деньги исчезнут.

**Транзакция** объединяет команды в одно целое:

```sql
BEGIN;
UPDATE products SET stock = stock - 1 WHERE id = 4;
INSERT INTO orders (id, customer_id, status, created_at)
VALUES (300, 7, 'new', '2024-07-01');
INSERT INTO order_items VALUES (300, 4, 1, 3200);
COMMIT;
```

`BEGIN` начинает транзакцию, `COMMIT` сохраняет все изменения разом. До `COMMIT` другие подключения их обычно не видят.

В PostgreSQL есть и запись `START TRANSACTION`, в SQL Server — `BEGIN TRANSACTION`. Просто `BEGIN` работает в PostgreSQL и SQLite.

Без `BEGIN` каждая команда — отдельная транзакция, которая сохраняется сразу.
