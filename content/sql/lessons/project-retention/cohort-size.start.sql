SELECT STRFTIME('%Y-%m', signup_date) AS cohort, COUNT(*) AS users_count
FROM users
GROUP BY STRFTIME('%Y-%m', signup_date)
ORDER BY cohort;
