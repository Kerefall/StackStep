SELECT user_id, MAX(minutes)
FROM views
GROUP BY user_id;
