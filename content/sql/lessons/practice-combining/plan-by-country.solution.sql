SELECT COALESCE(country, 'неизвестно') AS country_name,
       SUM(CASE WHEN plan = 'free' THEN 1 ELSE 0 END) AS free_users,
       SUM(CASE WHEN plan = 'basic' THEN 1 ELSE 0 END) AS basic_users,
       SUM(CASE WHEN plan = 'premium' THEN 1 ELSE 0 END) AS premium_users,
       COUNT(*) AS total
FROM users
GROUP BY COALESCE(country, 'неизвестно')
ORDER BY country_name;
