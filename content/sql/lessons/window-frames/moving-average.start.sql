SELECT watched_on, minutes,
       AVG(minutes) OVER (ORDER BY watched_on, id) AS smooth
FROM views
WHERE user_id = 1
ORDER BY watched_on, id;
