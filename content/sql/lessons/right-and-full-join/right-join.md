`RIGHT JOIN` сохраняет все строки **правой** таблицы, то есть записанной второй:

```sql
SELECT p.name AS product, c.name AS category
FROM products AS p
RIGHT JOIN categories AS c ON c.id = p.category_id
WHERE c.id IN (6, 8)
ORDER BY c.id, p.id;
```

| product | category |
|---|---|
| Комплект белья «Лён» | Постельное бельё |
| Наволочка | Постельное бельё |
| NULL | Сад |

Категория «Сад» осталась, хотя товаров в ней нет.

То же получится, если поменять таблицы местами и написать `LEFT JOIN`. На практике так и делают: читать запрос проще, когда главная таблица всегда стоит первой.

PostgreSQL поддерживает `RIGHT` и `FULL JOIN` давно, SQLite — с версии 3.39 (2022 год). В MySQL есть `RIGHT JOIN`, но нет `FULL JOIN`.
