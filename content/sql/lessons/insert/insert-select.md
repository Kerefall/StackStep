Вместо `VALUES` можно поставить `SELECT`. Так переносят данные в архив или наполняют отчётную таблицу:

```sql
INSERT INTO categories (id, name, parent_id)
SELECT id + 100, name || ' (архив)', NULL
FROM categories
WHERE parent_id IS NULL;
```

Столбцы сопоставляются по порядку, как в `UNION`.

Номера строкам обычно выдаёт сама база. В SQLite для столбца `INTEGER PRIMARY KEY` достаточно не указывать `id`. В PostgreSQL столбец объявляют так: `id bigint GENERATED ALWAYS AS IDENTITY`.

Не вычисляйте новый номер как `MAX(id) + 1`: два одновременных запроса получат одинаковое число.
