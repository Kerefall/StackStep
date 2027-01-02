В серверных СУБД у каждого подключения есть роль, а у роли — права. Аналитику нужно читать заказы, но не менять их:

```sql
CREATE ROLE analyst LOGIN;
GRANT USAGE ON SCHEMA public TO analyst;
GRANT SELECT ON orders, order_items TO analyst;
GRANT SELECT (id, city) ON customers TO analyst;
```

Права называются по командам: `SELECT`, `INSERT`, `UPDATE`, `DELETE`, а также `TRUNCATE`, `REFERENCES`, `EXECUTE` для функций. Последняя строка разрешает читать только два столбца: имена и почта останутся закрыты.

Удобно создать роль-группу и включать в неё людей:

```sql
CREATE ROLE readers;
GRANT SELECT ON orders TO readers;
GRANT readers TO analyst;
```

В SQLite ролей и `GRANT` нет: доступ определяется правами на файл базы. Поэтому здесь вместо задачи — квизы.
