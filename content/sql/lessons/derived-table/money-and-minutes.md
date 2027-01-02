Для **каждого** пользователя посчитайте минуты просмотра и сумму успешных платежей (`paid`).

```text
users (id, name, country, plan, signup_date)
-- пользователи; country может быть NULL, plan: 'free', 'basic', 'premium'

views (id, user_id, show_id, watched_on, minutes)
-- просмотры; один пользователь может смотреть одно и то же много раз

payments (id, user_id, paid_on, amount, status)
-- платежи; status: 'paid', 'failed', 'refunded'
```

Выведите `name`, минуты, сумму; если данных нет — 0. Упорядочьте по `id` пользователя.
