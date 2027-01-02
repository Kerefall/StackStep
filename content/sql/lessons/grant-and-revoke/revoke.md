`REVOKE` отменяет выданное:

```sql
REVOKE INSERT, UPDATE ON orders FROM analyst;
REVOKE ALL ON customers FROM analyst;
```

Две тонкости PostgreSQL:

- Права **складываются**. Если роль входит в группу с правом `SELECT`, отзыв у самой роли ничего не даст, пока право есть у группы. Отдельного запрета «несмотря ни на что» нет. В SQL Server для этого есть команда `DENY`.
- `GRANT SELECT ON ALL TABLES IN SCHEMA public` действует на таблицы, которые есть **сейчас**. Для будущих нужна команда `ALTER DEFAULT PRIVILEGES`.

Посмотреть права на таблицу в `psql` помогает команда `\dp orders`.
