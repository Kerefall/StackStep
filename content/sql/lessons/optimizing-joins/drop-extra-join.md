Запрос считает выручку по статусам, но присоединяет таблицы, которые не нужны.

```text
orders (id, customer_id, status, created_at, delivered_at, promo_code)
-- заказы; status: 'new', 'shipped', 'delivered', 'cancelled',
-- delivered_at и promo_code могут быть NULL

order_items (order_id, product_id, quantity, price)
-- позиции заказов; price — цена за штуку на момент заказа
```

Оставьте только нужные соединения. Ответ исправьте так: добавьте третий столбец — число **заказов** с этим статусом. Столбцы: `status`, выручка, число заказов. Упорядочьте по статусу.
