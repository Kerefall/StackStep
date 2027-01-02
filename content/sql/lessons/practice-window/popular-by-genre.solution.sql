WITH counts AS (
  SELECT s.genre, s.title, COUNT(*) AS views_count
  FROM shows AS s
  JOIN views AS v ON v.show_id = s.id
  GROUP BY s.id, s.genre, s.title
),
ranked AS (
  SELECT genre, title, views_count,
         RANK() OVER (PARTITION BY genre ORDER BY views_count DESC) AS place
  FROM counts
)
SELECT genre, title, views_count
FROM ranked
WHERE place = 1
ORDER BY genre, title;
