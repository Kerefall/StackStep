SELECT user_id, show_id, watched_on, minutes, COUNT(*)
FROM views
GROUP BY user_id, show_id, watched_on, minutes
HAVING COUNT(*) > 1;
