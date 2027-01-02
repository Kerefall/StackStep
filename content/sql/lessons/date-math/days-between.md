Вычитать текстовые даты напрямую нельзя: `'2024-03-12' - '2024-03-08'` в SQLite даст 0, потому что из каждой строки возьмётся только начальное число, 2024. Разницу считают через `JULIANDAY`:

```sql
SELECT id,
       CAST(JULIANDAY(delivered_at) - JULIANDAY(created_at) AS INTEGER) AS days
FROM orders
WHERE id IN (101, 102, 104);
```

| id | days |
|---|---|
| 101 | 3 |
| 102 | 7 |
| 104 | NULL |

Заказ 104 отменён, даты доставки нет, поэтому и срок равен `NULL`.

`JULIANDAY` возвращает дробное число. Для дат без времени разность всегда целая, и `CAST` лишь приводит её к типу `INTEGER`.

В PostgreSQL два значения типа `date` просто вычитают, в SQL Server пишут `DATEDIFF(day, a, b)`.
