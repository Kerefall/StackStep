Найдите пользователей, у которых есть хотя бы один просмотр длиннее **100 минут**.

```text
users (id, name, country, plan, signup_date)
-- пользователи; country может быть NULL, plan: 'free', 'basic', 'premium'

views (id, user_id, show_id, watched_on, minutes)
-- просмотры; один пользователь может смотреть одно и то же много раз
```

Используйте `EXISTS`. Выведите `name`. Порядок строк не важен.
