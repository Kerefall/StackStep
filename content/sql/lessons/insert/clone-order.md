Покупатель 2 хочет повторить заказ 102. Новый заказ с номером **200** создаёт заготовка. Допишите запрос, который копирует в него **все позиции** заказа 102, но с **текущими ценами** из `products`.

```text
order_items (order_id, product_id, quantity, price)
-- позиции заказов; price — цена за штуку на момент заказа

products (id, name, category_id, price, stock, weight_g)
-- товары; price — текущая цена в рублях, stock — остаток на складе,
-- category_id и weight_g могут быть NULL
```
