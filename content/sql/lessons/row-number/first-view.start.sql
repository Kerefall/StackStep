SELECT v.user_id, s.title
FROM views AS v
JOIN shows AS s ON s.id = v.show_id
ORDER BY v.user_id;
