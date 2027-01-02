Удалите все **отменённые** заказы вместе с их позициями. Позиции ссылаются на заказы, поэтому порядок команд важен.

```text
orders (id, customer_id, status, created_at, delivered_at, promo_code)
-- заказы; status: 'new', 'shipped', 'delivered', 'cancelled',
-- delivered_at и promo_code могут быть NULL

order_items (order_id, product_id, quantity, price)
-- позиции заказов; price — цена за штуку на момент заказа
```
