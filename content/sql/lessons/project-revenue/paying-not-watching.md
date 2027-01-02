Поддержка хочет написать пользователям, у которых **последний по дате** платёж закончился не успехом (статус не `paid`).

```text
users (id, name, country, plan, signup_date)
-- пользователи; country может быть NULL, plan: 'free', 'basic', 'premium'

payments (id, user_id, paid_on, amount, status)
-- платежи; status: 'paid', 'failed', 'refunded'
```

Выведите `name`, дату и статус последнего платежа. Упорядочьте по имени.
