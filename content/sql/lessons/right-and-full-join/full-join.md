`FULL JOIN` сохраняет строки **обеих** таблиц: пары соединены, а у строк без пары вторая половина пуста. Слово `OUTER` можно опускать.

```sql
SELECT p.name AS product, c.name AS category
FROM products AS p
FULL JOIN categories AS c ON c.id = p.category_id
WHERE p.id IS NULL OR c.id IS NULL
ORDER BY p.id, c.id;
```

| product | category |
|---|---|
| NULL | Кухня |
| NULL | Спальня |
| NULL | Сад |
| Подарочная карта | NULL |

Условие оставило только «непарные» строки с обеих сторон: подарочную карту без категории и категории без товаров.

Так сверяют два списка: остатки на складе и в бухгалтерии, пользователей в двух системах. Ключ при этом берут из той таблицы, где он есть: `COALESCE(a.id, b.id)`.
