Найдите покупателей, чей адрес почты **заканчивается** на `@example.com` и которые живут **не в Москве**.

```text
customers (id, name, email, city, registered_at, referred_by)
-- покупатели; email и city могут быть NULL,
-- referred_by — id покупателя, который пригласил (или NULL)
```

Выведите столбцы `name`, `email`, `city`. Порядок строк не важен.
