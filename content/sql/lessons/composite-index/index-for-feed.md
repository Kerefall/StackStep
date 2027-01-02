Приложение постоянно выполняет такой запрос:

```sql
SELECT show_id, watched_on
FROM views
WHERE user_id = 5 AND watched_on >= '2024-02-01'
ORDER BY watched_on;
```

Создайте для него один составной индекс с именем `idx_views_history`.

```text
views (id, user_id, show_id, watched_on, minutes)
-- просмотры; один пользователь может смотреть одно и то же много раз
```
