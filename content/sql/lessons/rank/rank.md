Если два участника набрали поровну, кто из них второй? Функции отвечают по-разному:

```sql
SELECT name, salary,
       ROW_NUMBER() OVER (ORDER BY salary DESC, id) AS row_num,
       RANK()       OVER (ORDER BY salary DESC) AS rnk,
       DENSE_RANK() OVER (ORDER BY salary DESC) AS dense
FROM employees
WHERE department = 'Продажи'
ORDER BY salary DESC, id;
```

| name | salary | row_num | rnk | dense |
|---|---|---|---|---|
| Павел Громов | 210000 | 1 | 1 | 1 |
| Семён Ежов | 120000 | 2 | 2 | 2 |
| Таисия Зимина | 120000 | 3 | 2 | 2 |
| Харитон Лугов | 82500 | 4 | 4 | 3 |

- `ROW_NUMBER` всегда даёт разные номера.
- `RANK` даёт равным одно место, а следующие места **пропускает**: после двух вторых идёт четвёртый, как в спорте.
- `DENSE_RANK` места **не пропускает**: после двух вторых идёт третий.

В `RANK` и `DENSE_RANK` не добавляйте `id` в сортировку: тогда совпадений не останется и ничьих не будет.
