Для каждого пользователя, у которого есть **и** просмотры, **и** платежи, посчитайте то и другое.

```text
users (id, name, country, plan, signup_date)
-- пользователи; country может быть NULL, plan: 'free', 'basic', 'premium'

views (id, user_id, show_id, watched_on, minutes)
-- просмотры; один пользователь может смотреть одно и то же много раз

payments (id, user_id, paid_on, amount, status)
-- платежи; status: 'paid', 'failed', 'refunded'
```

Выведите `name`, число просмотров, число платежей. Упорядочьте по `id` пользователя.
