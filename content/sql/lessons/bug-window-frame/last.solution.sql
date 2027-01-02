SELECT id, name, department, salary,
       MAX(salary) OVER (PARTITION BY department) AS top_salary
FROM employees
ORDER BY id;
