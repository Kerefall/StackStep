Помните ловушку размножения? Подзапросы решают её надёжно: каждая ветвь сворачивается до одной строки на книгу, и умножать уже нечего.

```sql
SELECT b.title, a.authors_count, l.loans_count
FROM books AS b
JOIN (SELECT book_id, COUNT(*) AS authors_count
      FROM book_authors GROUP BY book_id) AS a ON a.book_id = b.id
JOIN (SELECT book_id, COUNT(*) AS loans_count
      FROM loans GROUP BY book_id) AS l ON l.book_id = b.id
ORDER BY b.id;
```

| title | authors_count | loans_count |
|---|---|---|
| Тихая гавань | 1 | 2 |
| Карта без названий | 2 | 1 |
| Сигнал из Кассиопеи | 1 | 3 |

*Показаны первые 3 из 10 строк.*

Это работает и для сумм, где `DISTINCT` не спасал. Чтобы сохранить книги без выдач, замените `JOIN` на `LEFT JOIN` и добавьте `COALESCE`.
