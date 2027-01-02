Найдите товары, которые **ни разу** не попали в заказ.

```text
products (id, name, category_id, price, stock, weight_g)
-- товары; price — текущая цена в рублях, stock — остаток на складе,
-- category_id и weight_g могут быть NULL

order_items (order_id, product_id, quantity, price)
-- позиции заказов; price — цена за штуку на момент заказа
```

Выведите `id`, `name`, `stock`. Порядок строк не важен.
