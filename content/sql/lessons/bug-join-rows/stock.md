Для категорий 2 и 7 нужны общий остаток на складе и число проданных штук: `category_id`, `stock`, `sold`, по категории.

**Что вы увидите:** остаток в несколько раз больше настоящего. Проданные штуки при этом верны.

```text
products (id, name, category_id, price, stock, weight_g)
order_items (order_id, product_id, quantity, price)
```
