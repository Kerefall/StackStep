SELECT department, name,
       ROUND(salary * 100.0 / SUM(salary) OVER (PARTITION BY department), 1) AS share
FROM employees
ORDER BY department, id;
