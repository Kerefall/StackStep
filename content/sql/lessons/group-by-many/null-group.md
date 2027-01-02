Все строки с `NULL` попадают в **одну общую группу**:

```sql
SELECT promo_code, COUNT(*) AS orders_count
FROM orders
GROUP BY promo_code
ORDER BY orders_count DESC, promo_code;
```

| promo_code | orders_count |
|---|---|
| NULL | 11 |
| LOVE14 | 2 |
| SPRING | 2 |

*Показаны первые 3 из 5 строк.*

Это удобно: заказы без промокода не теряются.

Группируйте по ключу, а не по названию. В магазине две Анны Крыловы с разными `id`. Группировка по имени сложит их данные, и отчёт припишет одному человеку чужие заказы. Если в ответе нужно имя, пишите `GROUP BY id, name`.
