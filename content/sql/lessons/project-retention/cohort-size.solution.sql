WITH activity AS (
  SELECT u.id,
         STRFTIME('%Y-%m', u.signup_date) AS cohort,
         STRFTIME('%Y', v.watched_on) * 12 + STRFTIME('%m', v.watched_on)
         - (STRFTIME('%Y', u.signup_date) * 12 + STRFTIME('%m', u.signup_date)) AS month_no
  FROM users AS u
  LEFT JOIN views AS v ON v.user_id = u.id
)
SELECT cohort,
       COUNT(DISTINCT id) AS users_count,
       COUNT(DISTINCT CASE WHEN month_no = 0 THEN id END) AS month_0,
       COUNT(DISTINCT CASE WHEN month_no = 1 THEN id END) AS month_1
FROM activity
GROUP BY cohort
ORDER BY cohort;
