Отсортируйте пользователей по тарифу: сначала `premium`, затем `basic`, затем `free`.

```text
users (id, name, country, plan, signup_date)
-- пользователи; country может быть NULL, plan: 'free', 'basic', 'premium'
```

Выведите столбцы `name`, `plan`. Порядок: по тарифу, как указано выше, внутри тарифа — по имени по возрастанию.
