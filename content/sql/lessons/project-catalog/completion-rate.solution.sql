SELECT s.title,
       COUNT(v.id) AS views_count,
       ROUND(SUM(CASE WHEN v.minutes >= s.duration_min * 0.9 THEN 1 ELSE 0 END)
             * 100.0 / NULLIF(COUNT(v.id), 0), 1) AS full_share
FROM shows AS s
LEFT JOIN views AS v ON v.show_id = s.id
GROUP BY s.id, s.title
ORDER BY s.id;
