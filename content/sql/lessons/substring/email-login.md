Имя ящика — часть адреса **до** знака `@`.

```text
customers (id, name, email, city, registered_at, referred_by)
-- покупатели; email и city могут быть NULL,
-- referred_by — id покупателя, который пригласил (или NULL)
```

Для покупателей с указанной почтой выведите `email` и имя ящика. Например, для `anna@example.com` это `anna`. Порядок строк не важен.
