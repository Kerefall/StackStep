Создайте индексы для таблиц библиотеки:

1. `idx_loans_reader` по столбцу `reader_id` таблицы `loans`;
2. `idx_loans_book` по столбцу `book_id` таблицы `loans`;
3. **уникальный** `idx_readers_email` по столбцу `email` таблицы `readers`.

```text
loans (id, book_id, reader_id, loaned_on, due_on, returned_on)
-- выдачи; due_on — вернуть до, returned_on — когда вернули
-- (NULL, если книга ещё на руках)

readers (id, name, email, joined_on)
-- читатели; email может быть NULL
```
