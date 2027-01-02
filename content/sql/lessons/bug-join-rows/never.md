Для каждого товара посчитайте, в скольких строках заказов он встречается: `id`, `name`, `order_lines`, по `id`.

**Что вы увидите:** у товаров, которые никто не покупал, стоит 1, а не 0.

```text
products (id, name, category_id, price, stock, weight_g)
order_items (order_id, product_id, quantity, price)
```
