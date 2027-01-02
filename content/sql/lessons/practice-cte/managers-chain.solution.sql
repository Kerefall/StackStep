WITH RECURSIVE chain AS (
  SELECT id, name, manager_id, 0 AS step
  FROM employees
  WHERE id = 8
  UNION ALL
  SELECT m.id, m.name, m.manager_id, c.step + 1
  FROM employees AS m
  JOIN chain AS c ON m.id = c.manager_id
)
SELECT step, name
FROM chain
ORDER BY step;
