Служба поддержки хочет видеть заказы, у которых статус **не** `delivered`.

```text
orders (id, customer_id, status, created_at, delivered_at, promo_code)
-- заказы; status: 'new', 'shipped', 'delivered', 'cancelled',
-- delivered_at и promo_code могут быть NULL
```

Выведите столбцы `id`, `status`. Порядок строк не важен.
