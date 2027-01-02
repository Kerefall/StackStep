SELECT department, ROUND(SUM(salary) / COUNT(*), 2) AS avg_salary
FROM employees
GROUP BY department
ORDER BY department;
