Найдите заказы, у которых **нет даты доставки**, но которые при этом **не отменены**.

```text
orders (id, customer_id, status, created_at, delivered_at, promo_code)
-- заказы; status: 'new', 'shipped', 'delivered', 'cancelled',
-- delivered_at и promo_code могут быть NULL
```

Выведите столбцы `id`, `status`, `created_at`. Порядок строк не важен.
