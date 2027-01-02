Покажите выдачи вместе с именами читателей.

```text
loans (id, book_id, reader_id, loaned_on, due_on, returned_on)
-- выдачи; due_on — вернуть до, returned_on — когда вернули
-- (NULL, если книга ещё на руках)

readers (id, name, email, joined_on)
-- читатели; email может быть NULL
```

Выведите дату выдачи `loaned_on` и имя читателя. Порядок строк не важен.
