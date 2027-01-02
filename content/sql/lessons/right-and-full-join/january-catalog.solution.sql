SELECT s.title, v.id
FROM views AS v
RIGHT JOIN shows AS s ON s.id = v.show_id
                     AND v.watched_on >= '2024-01-01'
                     AND v.watched_on < '2024-02-01'
ORDER BY s.id, v.id;
