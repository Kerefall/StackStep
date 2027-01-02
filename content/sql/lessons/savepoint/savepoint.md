Иногда отменить нужно только часть работы. `SAVEPOINT` ставит отметку, `ROLLBACK TO` возвращает к ней:

```sql
BEGIN;
INSERT INTO categories VALUES (20, 'Ковры', NULL);
SAVEPOINT before_extra;
INSERT INTO categories VALUES (21, 'Ошибка', NULL);
ROLLBACK TO before_extra;
INSERT INTO categories VALUES (22, 'Часы', NULL);
COMMIT;

SELECT id, name FROM categories WHERE id >= 20;
```

| id | name |
|---|---|
| 20 | Ковры |
| 22 | Часы |

Категория 21 исчезла, а 20 и 22 сохранены. Транзакция после `ROLLBACK TO` продолжается, её всё равно нужно завершить.

`RELEASE SAVEPOINT имя` убирает отметку, но не сохраняет изменения окончательно: это делает только `COMMIT`.

В PostgreSQL отметка нужна ещё и при ошибках. Без неё одна неудачная строка загрузки отменит всё, а с ней можно откатить только эту строку. В SQL Server команда называется `SAVE TRANSACTION`.
