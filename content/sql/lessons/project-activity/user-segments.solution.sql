WITH totals AS (
  SELECT u.id, COALESCE(SUM(v.minutes), 0) AS total
  FROM users AS u
  LEFT JOIN views AS v ON v.user_id = u.id
  GROUP BY u.id
)
SELECT CASE
         WHEN total = 0 THEN 'нет просмотров'
         WHEN total < 200 THEN 'редко'
         ELSE 'часто'
       END AS segment,
       COUNT(*) AS users_count
FROM totals
GROUP BY CASE
           WHEN total = 0 THEN 'нет просмотров'
           WHEN total < 200 THEN 'редко'
           ELSE 'часто'
         END
ORDER BY users_count DESC, segment;
