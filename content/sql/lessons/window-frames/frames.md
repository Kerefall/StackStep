Часть окна, по которой считается функция, называют **рамкой**. Её можно задать явно. Среднее по трём последним платежам:

```sql
SELECT paid_on, amount,
       ROUND(AVG(amount) OVER (
         ORDER BY paid_on, id
         ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
       ), 1) AS avg_3
FROM payments
WHERE status = 'paid'
ORDER BY paid_on, id;
```

| paid_on | amount | avg_3 |
|---|---|---|
| 2024-01-03 | 599 | 599 |
| 2024-01-10 | 299 | 449 |
| 2024-01-22 | 299 | 399 |
| 2024-02-02 | 599 | 399 |

*Показаны первые 4 из 12 строк.*

`2 PRECEDING` — две строки назад, `CURRENT ROW` — текущая, `1 FOLLOWING` — следующая, `UNBOUNDED PRECEDING` — начало окна, `UNBOUNDED FOLLOWING` — его конец.

В начале окна строк не хватает, и среднее берётся по тем, что есть.

`ROWS` считает **строки**, а не дни. Если платежей за день несколько или дни пропущены, «три строки» — это не «три дня».
