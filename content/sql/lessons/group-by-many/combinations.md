Если в `GROUP BY` перечислено несколько столбцов, группу образует каждое **сочетание** их значений:

```sql
SELECT customer_id, status, COUNT(*) AS orders_count
FROM orders
WHERE customer_id IN (1, 2, 3)
GROUP BY customer_id, status
ORDER BY customer_id, status;
```

| customer_id | status | orders_count |
|---|---|---|
| 1 | cancelled | 1 |
| 1 | delivered | 3 |
| 2 | delivered | 2 |
| 2 | new | 1 |
| 3 | cancelled | 1 |
| 3 | shipped | 1 |

Сочетания, которых в данных нет, в ответ не попадают. У покупателя 2 нет отменённых заказов, и строки «2, cancelled, 0» тоже нет. `GROUP BY` не выдумывает группы, он собирает существующие строки. Поэтому группировка таблицы заказов никогда не покажет покупателей без заказов: в этой таблице их просто нет. Как их увидеть, вы узнаете в уроке про `LEFT JOIN`.
