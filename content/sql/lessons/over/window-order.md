Оконные функции вычисляются **после** `WHERE`, `GROUP BY` и `HAVING`, но до общего `ORDER BY` и `LIMIT`. Отсюда два следствия.

Окно видит только отобранные строки. Если `WHERE` убрал отдел, его зарплаты ни в какую сумму не войдут.

Оконную функцию нельзя писать в `WHERE`: там она ещё не вычислена. Сначала посчитайте её в CTE, потом отбирайте:

```sql
WITH t AS (
  SELECT name, salary, AVG(salary) OVER (PARTITION BY department) AS dept_avg
  FROM employees
)
SELECT name, salary
FROM t
WHERE salary > dept_avg
ORDER BY salary DESC;
```

| name | salary |
|---|---|
| Юрий Носов | 260000 |
| Павел Громов | 210000 |
| Фаина Котова | 190000 |
| Рита Дольская | 180000 |

Сравните с коррелированным подзапросом, которым вы решали такую же задачу.
