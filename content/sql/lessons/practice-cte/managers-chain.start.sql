WITH RECURSIVE chain AS (
  SELECT id, name, manager_id, 0 AS step
  FROM employees
  WHERE id = 8
)
SELECT step, name
FROM chain
ORDER BY step;
