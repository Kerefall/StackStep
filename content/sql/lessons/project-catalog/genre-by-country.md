Для каждой страны найдите жанр, который смотрели **больше всего минут**. При равенстве покажите все жанры. Пользователей без страны отнесите к `неизвестно`.

```text
users (id, name, country, plan, signup_date)
-- пользователи; country может быть NULL, plan: 'free', 'basic', 'premium'

shows (id, title, kind, genre, duration_min)
-- каталог; kind: 'movie' или 'series'

views (id, user_id, show_id, watched_on, minutes)
-- просмотры; один пользователь может смотреть одно и то же много раз
```

Выведите страну, жанр, минуты. Упорядочьте по стране, затем по жанру.
