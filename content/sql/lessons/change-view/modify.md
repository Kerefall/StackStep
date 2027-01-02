В PostgreSQL определение заменяют одной командой:

```sql
CREATE OR REPLACE VIEW cheap_products AS
SELECT id, name, price
FROM products
WHERE price < 1000;
```

Новый запрос обязан сохранить прежние столбцы в том же порядке, добавлять можно только в конец. Переименовывают представление через `ALTER VIEW … RENAME TO …`. В SQL Server вместо этого пишут `CREATE OR ALTER VIEW` или `ALTER VIEW`.

В SQLite ни того, ни другого нет. Представление удаляют и создают заново:

```sql
CREATE VIEW cheap_products AS SELECT name FROM products WHERE price < 500;

DROP VIEW cheap_products;
CREATE VIEW cheap_products AS SELECT id, name, price FROM products WHERE price < 1000;
```

Это безопасно: вместе с представлением исчезает только запрос, данные лежат в таблицах.
