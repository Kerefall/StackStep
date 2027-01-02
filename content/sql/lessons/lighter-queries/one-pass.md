Перепишите запрос без подзапросов: одно соединение и группировка.

```text
customers (id, name, email, city, registered_at, referred_by)
-- покупатели; email и city могут быть NULL,
-- referred_by — id покупателя, который пригласил (или NULL)

orders (id, customer_id, status, created_at, delivered_at, promo_code)
-- заказы; status: 'new', 'shipped', 'delivered', 'cancelled',
-- delivered_at и promo_code могут быть NULL
```

Для **каждого** покупателя выведите `id`, число заказов, дату первого и дату последнего заказа. У кого заказов нет — 0 и `NULL`. Упорядочьте по `id`.
