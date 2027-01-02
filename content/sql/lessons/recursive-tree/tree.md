Самосоединение поднимает на один уровень. Рекурсия проходит дерево любой глубины. Вся команда Павла (`id` 2), прямая и непрямая:

```sql
WITH RECURSIVE team AS (
  SELECT id, name, 1 AS level
  FROM employees
  WHERE manager_id = 2
  UNION ALL
  SELECT e.id, e.name, t.level + 1
  FROM employees AS e
  JOIN team AS t ON e.manager_id = t.id
)
SELECT level, name
FROM team
ORDER BY level, name;
```

| level | name |
|---|---|
| 1 | Семён Ежов |
| 1 | Таисия Зимина |
| 2 | Харитон Лугов |

Начало — прямые подчинённые. Шаг ищет тех, чей руководитель попал в команду на прошлом шаге. Столбец `level` считает глубину.

Остановка здесь естественная: у нижнего уровня подчинённых нет, и новых строк не появляется.
