Промокоды хранятся как `WINTER` или `LOVE14`. В письме они должны выглядеть иначе: строчными буквами и со знаком `#` впереди, например `#winter`.

```text
orders (id, customer_id, status, created_at, delivered_at, promo_code)
-- заказы; status: 'new', 'shipped', 'delivered', 'cancelled',
-- delivered_at и promo_code могут быть NULL
```

Выведите `id` заказа и подпись для заказов, где промокод **указан**. Порядок строк не важен.
