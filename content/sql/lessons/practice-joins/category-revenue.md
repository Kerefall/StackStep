Посчитайте выручку по категориям. Учитывайте только **доставленные** заказы и цену на момент заказа.

```text
orders (id, customer_id, status, created_at, delivered_at, promo_code)
-- заказы; status: 'new', 'shipped', 'delivered', 'cancelled',
-- delivered_at и promo_code могут быть NULL

order_items (order_id, product_id, quantity, price)
-- позиции заказов; price — цена за штуку на момент заказа

products (id, name, category_id, price, stock, weight_g)
-- товары; price — текущая цена в рублях, stock — остаток на складе,
-- category_id и weight_g могут быть NULL

categories (id, name, parent_id)
-- категории; parent_id — id родительской категории
-- или NULL у категорий верхнего уровня
```

Выведите название категории, число проданных единиц и выручку. Упорядочьте по выручке от большей к меньшей.
