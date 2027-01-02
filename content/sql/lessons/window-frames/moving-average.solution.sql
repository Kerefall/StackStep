SELECT watched_on, minutes,
       ROUND(AVG(minutes) OVER (
         ORDER BY watched_on, id
         ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING
       ), 1) AS smooth
FROM views
WHERE user_id = 1
ORDER BY watched_on, id;
