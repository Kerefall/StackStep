Вложенные подзапросы приходится читать изнутри наружу. **CTE** (общее табличное выражение) выносит подзапрос наверх и даёт ему имя:

```sql
WITH order_totals AS (
  SELECT order_id, SUM(quantity * price) AS total
  FROM order_items
  GROUP BY order_id
)
SELECT COUNT(*) AS big_orders, MAX(total) AS biggest
FROM order_totals
WHERE total >= 5000;
```

| big_orders | biggest |
|---|---|
| 5 | 10180 |

После `WITH` идёт имя, `AS` и запрос в скобках. Дальше с `order_totals` обращаются как с таблицей. Живёт она только в пределах этого запроса.

Читается это сверху вниз: сначала суммы заказов, потом вопрос о них. А ещё к одному CTE можно обратиться несколько раз, тогда как подзапрос пришлось бы повторить.
