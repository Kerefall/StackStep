Полные имена загромождают запрос. Таблицам дают короткие псевдонимы:

```sql
SELECT o.id, c.name, c.city
FROM orders AS o
JOIN customers AS c ON c.id = o.customer_id
WHERE o.status = 'new';
```

| id | name | city |
|---|---|---|
| 117 | Борис Ланской | Казань |
| 118 | Егор Рябинин | Казань |

Столбец `id` есть в обеих таблицах. Если написать просто `id`, база ответит ошибкой о неоднозначном имени:

```sql
SELECT id, name
FROM orders AS o
JOIN customers AS c ON c.id = o.customer_id;
```

```text
ambiguous column name: id
```

В запросах с соединениями указывайте таблицу у **каждого** столбца, даже если имя пока уникально. Иначе запрос сломается, когда в соседней таблице появится столбец с таким же названием.
