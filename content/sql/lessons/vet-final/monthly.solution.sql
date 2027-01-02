WITH monthly AS (
  SELECT substr(visit_date, 1, 7) AS month, COUNT(*) AS visits, SUM(price) AS revenue
  FROM visits
  GROUP BY month
)
SELECT month, visits, revenue,
       SUM(revenue) OVER (ORDER BY month) AS total,
       revenue - LAG(revenue) OVER (ORDER BY month) AS change
FROM monthly
ORDER BY month;
