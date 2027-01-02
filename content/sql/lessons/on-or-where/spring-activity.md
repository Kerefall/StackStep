Покажите **всех** покупателей и число их заказов, созданных **с 1 марта по 31 мая 2024 года включительно**. Отменённые не считайте. Если заказов нет, выведите 0.

```text
customers (id, name, email, city, registered_at, referred_by)
-- покупатели; email и city могут быть NULL,
-- referred_by — id покупателя, который пригласил (или NULL)

orders (id, customer_id, status, created_at, delivered_at, promo_code)
-- заказы; status: 'new', 'shipped', 'delivered', 'cancelled',
-- delivered_at и promo_code могут быть NULL
```

Выведите `id` покупателя, `name`, число заказов. Упорядочьте по числу заказов от большего к меньшему, затем по `id` по возрастанию.
