Опасно присоединять к одной таблице **две независимые** связи «один ко многим». Посчитаем авторов и выдачи книги 7. Авторов у неё двое, выдавали её четыре раза:

```sql
SELECT COUNT(ba.author_id) AS authors_wrong,
       COUNT(l.id) AS loans_wrong,
       COUNT(DISTINCT ba.author_id) AS authors_ok,
       COUNT(DISTINCT l.id) AS loans_ok
FROM books AS b
JOIN book_authors AS ba ON ba.book_id = b.id
JOIN loans AS l ON l.book_id = b.id
WHERE b.id = 7;
```

| authors_wrong | loans_wrong | authors_ok | loans_ok |
|---|---|---|---|
| 8 | 8 | 2 | 4 |

Авторы и выдачи между собой не связаны, поэтому каждый автор соединился с каждой выдачей: 2 × 4 = 8 строк.

Для подсчёта помогает `DISTINCT`. С суммами так нельзя: `SUM(DISTINCT x)` потеряет законные повторы, например две оплаты по 450 рублей. Надёжный путь — посчитать итог по каждой ветви отдельно, а потом соединить. Для этого нужны подзапросы, до них осталось немного.
