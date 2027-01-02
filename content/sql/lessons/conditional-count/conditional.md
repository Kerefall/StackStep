`WHERE` действует на весь запрос. А если рядом нужны число доставленных и число отменённых заказов? Условие помещают внутрь агрегата:

```sql
SELECT COUNT(*) AS total,
       SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) AS delivered,
       SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled
FROM orders;
```

| total | delivered | cancelled |
|---|---|---|
| 18 | 12 | 2 |

Каждая строка превращается в 1 или 0, и сумма даёт количество.

PostgreSQL и SQLite понимают и более наглядную запись: `COUNT(*) FILTER (WHERE status = 'delivered')`. В MySQL и SQL Server её нет, а `CASE` работает везде.
