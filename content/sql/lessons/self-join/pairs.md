Самосоединение находит и похожие строки, например покупателей, которые зарегистрировались в один день:

```sql
SELECT a.name AS first, b.name AS second, a.registered_at
FROM customers AS a
JOIN customers AS b ON b.registered_at = a.registered_at
                   AND a.id < b.id
ORDER BY a.id;
```

| first | second | registered_at |
|---|---|---|
| Борис Ланской | Вера Мохова | 2023-03-05 |
| Жанна Седова | Игорь Тихонов | 2024-01-15 |

Условие `a.id < b.id` делает сразу два дела. Без него каждый совпал бы сам с собой, а каждая пара появилась бы дважды: «Борис — Вера» и «Вера — Борис». Условие `a.id <> b.id` убрало бы только первую проблему.
