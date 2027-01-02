Список таблиц хранится в самой базе: в SQLite — в `sqlite_master`, в PostgreSQL — в `information_schema.tables`. Из него можно **сгенерировать** команды обычным `SELECT`:

```sql
SELECT 'DROP TABLE "' || name || '";' AS command
FROM sqlite_master
WHERE type = 'table'
ORDER BY name;
```

| command |
|---|
| DROP TABLE "authors"; |
| DROP TABLE "book_authors"; |
| DROP TABLE "books"; |

*Показаны первые 3 из 5 строк.*

Запрос ничего не удаляет: он возвращает текст. Его просматривают и выполняют отдельно. Администраторы часто так делают, когда нужно повторить одну команду для сотни таблиц.

В SQLite нет `EXECUTE`, сгенерированный текст выполняет программа.
