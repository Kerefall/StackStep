SELECT s.genre, s.title, COUNT(*) AS views_count
FROM shows AS s
JOIN views AS v ON v.show_id = s.id
GROUP BY s.id, s.genre, s.title
ORDER BY s.genre, s.title;
