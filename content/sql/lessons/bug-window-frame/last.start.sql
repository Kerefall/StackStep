SELECT id, name, department, salary,
       LAST_VALUE(salary) OVER (PARTITION BY department ORDER BY salary) AS top_salary
FROM employees
ORDER BY id;
