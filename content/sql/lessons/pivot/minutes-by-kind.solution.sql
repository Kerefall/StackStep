SELECT STRFTIME('%Y-%m', v.watched_on) AS month,
       SUM(CASE WHEN s.kind = 'movie' THEN v.minutes ELSE 0 END) AS movie_minutes,
       SUM(CASE WHEN s.kind = 'series' THEN v.minutes ELSE 0 END) AS series_minutes
FROM views AS v
JOIN shows AS s ON s.id = v.show_id
GROUP BY STRFTIME('%Y-%m', v.watched_on)
ORDER BY month;
