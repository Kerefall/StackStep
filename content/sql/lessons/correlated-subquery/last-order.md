Для **каждого** покупателя покажите дату последнего заказа, используя подзапрос в `SELECT`. У кого заказов нет, там должен быть `NULL`.

```text
customers (id, name, email, city, registered_at, referred_by)
-- покупатели; email и city могут быть NULL,
-- referred_by — id покупателя, который пригласил (или NULL)

orders (id, customer_id, status, created_at, delivered_at, promo_code)
-- заказы; status: 'new', 'shipped', 'delivered', 'cancelled',
-- delivered_at и promo_code могут быть NULL
```

Выведите `id`, `name`, дату. Упорядочьте по `id`.
