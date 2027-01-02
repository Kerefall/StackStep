`FIRST_VALUE(x)` возвращает значение из первой строки рамки, `LAST_VALUE(x)` — из последней. С последней подвох:

```sql
SELECT name, salary,
       FIRST_VALUE(name) OVER (ORDER BY salary DESC) AS top,
       LAST_VALUE(name) OVER (ORDER BY salary DESC) AS wrong,
       LAST_VALUE(name) OVER (ORDER BY salary DESC
         ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS lowest
FROM employees
WHERE department = 'Склад'
ORDER BY salary DESC;
```

| name | salary | top | wrong | lowest |
|---|---|---|---|---|
| Фаина Котова | 190000 | Фаина Котова | Фаина Котова | Устин Ильин |
| Рита Дольская | 180000 | Фаина Котова | Рита Дольская | Устин Ильин |
| Устин Ильин | 97500 | Фаина Котова | Устин Ильин | Устин Ильин |

По умолчанию рамка кончается на текущей строке, поэтому `LAST_VALUE` вернул саму текущую строку. Расширьте рамку до конца окна или возьмите `FIRST_VALUE` с обратной сортировкой.
