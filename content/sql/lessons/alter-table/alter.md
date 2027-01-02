Приложение живёт, и таблицы меняются. Данные при этом сохраняются:

```sql
ALTER TABLE customers ADD COLUMN bonus INTEGER NOT NULL DEFAULT 0;
ALTER TABLE customers RENAME COLUMN registered_at TO signed_up_at;
ALTER TABLE customers DROP COLUMN referred_by;

SELECT * FROM customers;
```

| id | name | email | city | signed_up_at | bonus |
|---|---|---|---|---|---|
| 1 | Анна Крылова | anna@example.com | Москва | 2023-02-10 | 0 |
| 2 | Борис Ланской | boris@example.com | Казань | 2023-03-05 | 0 |

*Показаны первые 2 из 12 строк.*

Новый обязательный столбец требует `DEFAULT`: иначе что записать в уже существующие строки?

Переименовать таблицу можно так: `ALTER TABLE orders RENAME TO purchases`.

`DROP COLUMN` удаляет столбец вместе с данными. SQLite откажется, если столбец — первичный ключ, входит в индекс или участвует в ограничении другого столбца.
