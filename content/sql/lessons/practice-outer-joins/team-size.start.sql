SELECT manager_id, COUNT(*) AS team_size
FROM employees
GROUP BY manager_id;
