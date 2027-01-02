Вернуть товар можно в течение **14 дней** после доставки.

```text
orders (id, customer_id, status, created_at, delivered_at, promo_code)
-- заказы; status: 'new', 'shipped', 'delivered', 'cancelled',
-- delivered_at и promo_code могут быть NULL
```

Для доставленных заказов с промокодом выведите `id`, `delivered_at` и последний день возврата. Порядок строк не важен.
