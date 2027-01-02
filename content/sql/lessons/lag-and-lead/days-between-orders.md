Для каждого заказа посчитайте, сколько дней прошло с **предыдущего заказа того же покупателя**.

```text
orders (id, customer_id, status, created_at, delivered_at, promo_code)
-- заказы; status: 'new', 'shipped', 'delivered', 'cancelled',
-- delivered_at и promo_code могут быть NULL
```

Выведите `customer_id`, `id` заказа и число дней целым числом. У первого заказа покупателя должен быть `NULL`. Порядок заказов — по дате, затем по `id`; строки ответа упорядочьте по `customer_id`, затем по `id`.
