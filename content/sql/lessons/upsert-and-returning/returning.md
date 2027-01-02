Команды, меняющие данные, могут сразу вернуть затронутые строки:

```sql
UPDATE orders
SET status = 'shipped'
WHERE status = 'new'
RETURNING id, customer_id, status;
```

| id | customer_id | status |
|---|---|---|
| 117 | 2 | shipped |
| 118 | 6 | shipped |

После `INSERT` так узнают номер, который выдала база: `RETURNING id`. После `DELETE` — что именно удалено.

Второй запрос не нужен, и никто не вклинится между изменением и чтением. `RETURNING` есть в PostgreSQL и SQLite (с версии 3.35). Порядок возвращённых строк не гарантирован.
