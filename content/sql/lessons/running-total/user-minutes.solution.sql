SELECT user_id, watched_on, minutes,
       SUM(minutes) OVER (PARTITION BY user_id ORDER BY watched_on, id) AS total
FROM views
WHERE user_id IN (1, 5)
ORDER BY user_id, watched_on, id;
