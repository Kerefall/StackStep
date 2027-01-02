Найдите заказы, которые доставляли **больше четырёх дней**.

```text
orders (id, customer_id, status, created_at, delivered_at, promo_code)
-- заказы; status: 'new', 'shipped', 'delivered', 'cancelled',
-- delivered_at и promo_code могут быть NULL
```

Выведите столбцы `id` и число дней от `created_at` до `delivered_at` с псевдонимом `days`. Упорядочьте по числу дней от большего к меньшему, при равенстве — по `id` по возрастанию.
