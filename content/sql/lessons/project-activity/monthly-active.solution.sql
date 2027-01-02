SELECT STRFTIME('%Y-%m', watched_on) AS month,
       COUNT(DISTINCT user_id) AS active_users,
       COUNT(*) AS views_count,
       ROUND(SUM(minutes) * 1.0 / COUNT(DISTINCT user_id), 1) AS minutes_per_user
FROM views
GROUP BY STRFTIME('%Y-%m', watched_on)
ORDER BY month;
