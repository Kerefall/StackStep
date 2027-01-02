- `COUNT(*)` считает строки;
- `COUNT(столбец)` считает строки, где значение **не равно `NULL`**;
- `COUNT(DISTINCT столбец)` считает **разные** непустые значения.

```sql
SELECT COUNT(*) AS orders_count,
       COUNT(promo_code) AS with_promo,
       COUNT(DISTINCT customer_id) AS buyers
FROM orders;
```

| orders_count | with_promo | buyers |
|---|---|---|
| 18 | 7 | 9 |

Заказов 18, промокод указан в семи, а оформили их девять разных покупателей.

Не путайте с `SELECT DISTINCT COUNT(customer_id)`: там повторы убираются уже из результата, который и так состоит из одной строки.
