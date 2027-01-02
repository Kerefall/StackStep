Группировка по двум столбцам даёт «длинный» ответ: месяц, статус, число. Читать удобнее «широкий», где статусы стоят столбцами. Такой разворот называют **pivot**.

Вы уже знаете нужный приём, это условные суммы вместе с `GROUP BY`:

```sql
SELECT STRFTIME('%Y-%m', created_at) AS month,
       SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) AS delivered,
       SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled
FROM orders
GROUP BY STRFTIME('%Y-%m', created_at)
ORDER BY month;
```

| month | delivered | cancelled |
|---|---|---|
| 2024-01 | 2 | 0 |
| 2024-02 | 2 | 1 |
| 2024-03 | 3 | 1 |

*Показаны первые 3 из 6 строк.*

`GROUP BY` задаёт строки, каждый `CASE` — столбец, агрегат — значение в клетке.

В SQL Server и Oracle есть оператор `PIVOT`, в PostgreSQL — функция `crosstab` из расширения `tablefunc`. Вариант с `CASE` работает везде.
