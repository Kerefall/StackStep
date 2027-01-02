SELECT u.country, s.genre, SUM(v.minutes) AS total
FROM views AS v
JOIN users AS u ON u.id = v.user_id
JOIN shows AS s ON s.id = v.show_id
GROUP BY u.country, s.genre;
