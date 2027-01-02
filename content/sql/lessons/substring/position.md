Где начинается нужная часть, часто неизвестно заранее. В SQLite позицию подстроки возвращает `INSTR(s, подстрока)`, в PostgreSQL — `STRPOS` или стандартный `POSITION(подстрока IN s)`. Если подстроки нет, ответ — 0.

Домен почты — это всё, что стоит после `@`:

```sql
SELECT email,
       SUBSTR(email, INSTR(email, '@') + 1) AS domain
FROM customers
WHERE email IS NOT NULL;
```

| email | domain |
|---|---|
| anna@example.com | example.com |
| boris@example.com | example.com |

*Показаны первые 2 из 10 строк.*

Функции вложены: сначала вычисляется `INSTR`, его результат становится аргументом `SUBSTR`. Единица нужна, чтобы пропустить саму «собаку».
