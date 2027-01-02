`LIMIT 2` возьмёт две строки на весь ответ. Чтобы взять по две из каждой группы, соедините рейтинг с `PARTITION BY` и отберите места:

```sql
WITH ranked AS (
  SELECT category_id, name, price,
         ROW_NUMBER() OVER (PARTITION BY category_id
                            ORDER BY price DESC, id) AS n
  FROM products
  WHERE category_id IS NOT NULL
)
SELECT category_id, name, price
FROM ranked
WHERE n <= 2
ORDER BY category_id, n;
```

| category_id | name | price |
|---|---|---|
| 2 | Сковорода 26 см | 2490 |
| 2 | Кружка «Юг» | 690 |
| 3 | Блендер | 4590 |
| 3 | Тостер | 2490 |
| 4 | Чайник электрический | 3200 |

*Показаны первые 5 из 10 строк.*

Функцию выбирают по смыслу вопроса:

- ровно N строк в группе — `ROW_NUMBER`;
- все, кто делит первые N мест, — `RANK`;
- все строки с N наибольшими **значениями** — `DENSE_RANK`.
