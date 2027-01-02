Для виджета на главной странице нужны счётчики заказов, созданных **с 1 марта 2024 года**.

```text
orders (id, customer_id, status, created_at, delivered_at, promo_code)
-- заказы; status: 'new', 'shipped', 'delivered', 'cancelled',
-- delivered_at и promo_code могут быть NULL
```

Выведите одну строку с тремя числами:

1. доставленные (`delivered`)
2. отменённые (`cancelled`)
3. остальные — новые и отправленные вместе
