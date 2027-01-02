WITH RECURSIVE tree AS (
  SELECT id, name, 0 AS level
  FROM categories
  WHERE id = 1
  UNION ALL
  SELECT c.id, c.name, t.level + 1
  FROM categories AS c
  JOIN tree AS t ON c.parent_id = t.id
)
SELECT level, name
FROM tree
ORDER BY level, name;
