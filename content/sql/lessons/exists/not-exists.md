Кто из покупателей никого не пригласил? Просится `NOT IN`:

```sql
SELECT name
FROM customers
WHERE id NOT IN (SELECT referred_by FROM customers);
```

*Результат пуст: ни одной строки.*

Пусто. В `referred_by` есть `NULL`, а `NOT IN` со списком, где есть `NULL`, никогда не бывает истинным. `NOT EXISTS` такой беды не знает:

```sql
SELECT c.name
FROM customers AS c
WHERE NOT EXISTS (
  SELECT 1 FROM customers AS r WHERE r.referred_by = c.id
)
ORDER BY c.id;
```

| name |
|---|
| Вера Мохова |
| Глеб Осин |
| Егор Рябинин |

*Показаны первые 3 из 8 строк.*

Если столбец может быть пустым, пишите `NOT EXISTS`. Тогда не придётся помнить об условии `IS NOT NULL` внутри подзапроса.
