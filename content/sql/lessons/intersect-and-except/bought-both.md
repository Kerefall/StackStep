Найдите покупателей, которые заказывали и товар `1`, и товар `2`. Товары могли быть **в разных заказах**, статус не важен.

```text
orders (id, customer_id, status, created_at, delivered_at, promo_code)
-- заказы; status: 'new', 'shipped', 'delivered', 'cancelled',
-- delivered_at и promo_code могут быть NULL

order_items (order_id, product_id, quantity, price)
-- позиции заказов; price — цена за штуку на момент заказа
```

Выведите один столбец `customer_id` без повторов. Порядок строк не важен.
