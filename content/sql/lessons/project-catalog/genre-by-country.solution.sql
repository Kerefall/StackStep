WITH totals AS (
  SELECT COALESCE(u.country, 'неизвестно') AS country,
         s.genre,
         SUM(v.minutes) AS total
  FROM views AS v
  JOIN users AS u ON u.id = v.user_id
  JOIN shows AS s ON s.id = v.show_id
  GROUP BY COALESCE(u.country, 'неизвестно'), s.genre
),
ranked AS (
  SELECT country, genre, total,
         RANK() OVER (PARTITION BY country ORDER BY total DESC) AS place
  FROM totals
)
SELECT country, genre, total
FROM ranked
WHERE place = 1
ORDER BY country, genre;
