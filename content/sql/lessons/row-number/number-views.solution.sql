SELECT user_id, watched_on, show_id,
       ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY watched_on, id) AS n
FROM views
ORDER BY user_id, n;
