SELECT STRFTIME('%Y-%m', v.watched_on) AS month, s.kind, SUM(v.minutes)
FROM views AS v
JOIN shows AS s ON s.id = v.show_id
GROUP BY STRFTIME('%Y-%m', v.watched_on), s.kind
ORDER BY month;
