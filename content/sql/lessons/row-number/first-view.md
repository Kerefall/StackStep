С какого шоу начал каждый пользователь?

```text
views (id, user_id, show_id, watched_on, minutes)
-- просмотры; один пользователь может смотреть одно и то же много раз

shows (id, title, kind, genre, duration_min)
-- каталог; kind: 'movie' или 'series'
```

Первый просмотр — самый ранний по дате, при равной дате — с меньшим `id`. Выведите `user_id` и `title`. Упорядочьте по `user_id`.
