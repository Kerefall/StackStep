SELECT user_id, SUM(minutes) AS total
FROM views
GROUP BY user_id;
