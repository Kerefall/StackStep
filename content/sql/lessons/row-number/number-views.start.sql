SELECT user_id, watched_on, show_id,
       ROW_NUMBER() OVER (ORDER BY id) AS n
FROM views
ORDER BY user_id, n;
