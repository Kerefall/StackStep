Вы впервые видите таблицу заказов и хотите узнать, какие статусы в ней встречаются.

```text
orders (id, customer_id, status, created_at, delivered_at, promo_code)
-- заказы; status: 'new', 'shipped', 'delivered', 'cancelled',
-- delivered_at и promo_code могут быть NULL
```

Выведите один столбец `status`. Каждый статус должен встретиться ровно один раз. Порядок строк не важен.
