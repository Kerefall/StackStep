Товар пришёл на склад. Если запись о нём есть, остаток нужно увеличить, если нет — создать строку. Проверять `SELECT`-ом, а потом решать — ненадёжно: между двумя запросами строку может добавить кто-то другой.

```sql
INSERT INTO products (id, name, price, stock)
VALUES (1, 'Кружка «Север»', 450, 30)
ON CONFLICT (id) DO UPDATE
SET stock = products.stock + excluded.stock;

SELECT id, name, stock FROM products WHERE id = 1;
```

| id | name | stock |
|---|---|---|
| 1 | Кружка «Север» | 150 |

`ON CONFLICT (id)` срабатывает, если такой ключ уже есть. `excluded` — строка, которую пытались вставить. Вариант `DO NOTHING` просто пропускает её.

Столбец в скобках должен быть первичным ключом или уникальным. Запись работает в PostgreSQL и SQLite; в MySQL вместо неё `ON DUPLICATE KEY UPDATE`, в SQL Server — `MERGE`.
