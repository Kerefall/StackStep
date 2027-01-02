Покупатель **11** берёт **2** электрических чайника (товар **4**). В одной транзакции:

1. создайте заказ `id` 119, статус `new`, дата `2024-07-01`;
2. добавьте позицию: цену возьмите **запросом** из `products`;
3. уменьшите остаток на 2;
4. сохраните.

```text
orders (id, customer_id, status, created_at, delivered_at, promo_code)
-- заказы; status: 'new', 'shipped', 'delivered', 'cancelled',
-- delivered_at и promo_code могут быть NULL

order_items (order_id, product_id, quantity, price)
-- позиции заказов; price — цена за штуку на момент заказа

products (id, name, category_id, price, stock, weight_g)
-- товары; price — текущая цена в рублях, stock — остаток на складе,
-- category_id и weight_g могут быть NULL
```
