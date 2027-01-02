Найдите заказы, оформленные начиная с **1 апреля 2024 года**, в которых **не использован** промокод `SUMMER`. Заказ совсем без промокода тоже подходит.

```text
orders (id, customer_id, status, created_at, delivered_at, promo_code)
-- заказы; status: 'new', 'shipped', 'delivered', 'cancelled',
-- delivered_at и promo_code могут быть NULL
```

Выведите столбцы `id`, `promo_code`. Порядок строк не важен.
