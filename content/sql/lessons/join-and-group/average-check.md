Посчитайте выручку по месяцам. Учитывайте только заказы `delivered`, месяц берите по дате **создания**.

```text
orders (id, customer_id, status, created_at, delivered_at, promo_code)
-- заказы; status: 'new', 'shipped', 'delivered', 'cancelled',
-- delivered_at и promo_code могут быть NULL

order_items (order_id, product_id, quantity, price)
-- позиции заказов; price — цена за штуку на момент заказа
```

Выведите столбцы:

1. месяц в виде `ГГГГ-ММ`
2. число заказов
3. выручка — сумма `quantity * price`
4. средний чек — выручка, делённая на число заказов, с округлением до двух знаков

Упорядочьте по месяцу по возрастанию.
