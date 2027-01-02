По дороге можно накапливать значения, например полный путь категории:

```sql
WITH RECURSIVE tree AS (
  SELECT id, name AS path
  FROM categories
  WHERE parent_id IS NULL
  UNION ALL
  SELECT c.id, t.path || ' / ' || c.name
  FROM categories AS c
  JOIN tree AS t ON c.parent_id = t.id
)
SELECT path
FROM tree
ORDER BY path;
```

| path |
|---|
| Кухня |
| Кухня / Посуда |
| Кухня / Техника |
| Кухня / Техника / Чайники |

*Показаны первые 4 из 8 строк.*

Если по ошибке категория A вложена в B, а B — в A, обход не закончится. От этого защищает ограничение глубины: `WHERE t.level < 20`. Ещё один способ — `UNION` вместо `UNION ALL`: он отбросит повторную строку. Но `UNION` поможет, только если строка повторяется целиком, а столбец с уровнем или путём каждый раз делает её новой.
