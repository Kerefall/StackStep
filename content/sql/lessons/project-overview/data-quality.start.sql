SELECT COUNT(*)
FROM views AS v
JOIN shows AS s ON s.id = v.show_id
WHERE v.minutes > s.duration_min;
