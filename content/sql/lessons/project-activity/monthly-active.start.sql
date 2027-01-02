SELECT STRFTIME('%Y-%m', watched_on) AS month,
       COUNT(user_id) AS active_users
FROM views
GROUP BY STRFTIME('%Y-%m', watched_on)
ORDER BY month;
