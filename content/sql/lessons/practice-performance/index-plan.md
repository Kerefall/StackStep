Магазин чаще всего выполняет три запроса:

1. позиции с определённым товаром: `WHERE product_id = ?` в `order_items`;
2. новые заказы от старых к новым: `WHERE status = ? ORDER BY created_at` в `orders`;
3. товары категории: `WHERE category_id = ?` в `products`.

Создайте три индекса: `idx_items_product`, `idx_orders_status_date`, `idx_products_category`.

Ключ `order_items` — это `(order_id, product_id)`. Поиску по одному `product_id` он не помогает.
