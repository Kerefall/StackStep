Дату двигают по-разному в каждой СУБД:

| Система | Плюс 30 дней |
|---|---|
| SQLite | `DATE(d, '+30 days')` |
| PostgreSQL | `d + INTERVAL '30 days'` |
| SQL Server | `DATEADD(day, 30, d)` |

```sql
SELECT DATE('2024-02-14', '+30 days') AS plus_30,
       DATE('2024-02-14', 'start of month') AS first_day,
       DATE('2024-02-14', 'start of month', '+1 month', '-1 day') AS last_day;
```

| plus_30 | first_day | last_day |
|---|---|---|
| 2024-03-15 | 2024-02-01 | 2024-02-29 |

В SQLite сдвиги выполняются слева направо. Последний день месяца получается так: к первому числу прибавить месяц и отнять день. Не нужно помнить, сколько дней в феврале.
