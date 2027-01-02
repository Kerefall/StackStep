WITH ranked AS (
  SELECT user_id, show_id,
         ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY watched_on, id) AS n
  FROM views
)
SELECT r.user_id, s.title
FROM ranked AS r
JOIN shows AS s ON s.id = r.show_id
WHERE r.n = 1
ORDER BY r.user_id;
