Создайте представление `active_loans` для книг, которые **ещё не вернули**.

```text
loans (id, book_id, reader_id, loaned_on, due_on, returned_on)
-- выдачи; due_on — вернуть до, returned_on — когда вернули
-- (NULL, если книга ещё на руках)

readers (id, name, email, joined_on)
-- читатели; email может быть NULL

books (id, title, genre, year, pages, copies)
-- книги; genre может быть NULL, copies — число экземпляров
```

Столбцы представления, именно с такими именами: `reader` (имя читателя), `title` (название книги), `due_on`.
