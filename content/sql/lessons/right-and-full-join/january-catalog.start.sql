SELECT s.title, v.id
FROM views AS v
JOIN shows AS s ON s.id = v.show_id
ORDER BY s.id, v.id;
