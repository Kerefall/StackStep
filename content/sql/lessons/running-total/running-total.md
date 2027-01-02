Если добавить `ORDER BY` внутрь окна агрегата, он считает не всё окно, а его часть **от начала до текущей строки**:

```sql
SELECT paid_on, amount,
       SUM(amount) OVER (ORDER BY paid_on, id) AS total
FROM payments
WHERE status = 'paid'
ORDER BY paid_on, id;
```

| paid_on | amount | total |
|---|---|---|
| 2024-01-03 | 599 | 599 |
| 2024-01-10 | 299 | 898 |
| 2024-01-22 | 299 | 1197 |
| 2024-02-02 | 599 | 1796 |

*Показаны первые 4 из 12 строк.*

Так строят накопленную выручку, число пользователей на каждую дату, остаток на счёте.

Вместе с `PARTITION BY` итог начинается заново в каждой группе: `SUM(amount) OVER (PARTITION BY user_id ORDER BY paid_on, id)`.
