SELECT m.name,
       COUNT(*) AS team_size,
       ROUND(AVG(e.salary)) AS avg_salary
FROM employees AS e
JOIN employees AS m ON m.id = e.manager_id
GROUP BY m.id, m.name
ORDER BY team_size DESC, m.name;
