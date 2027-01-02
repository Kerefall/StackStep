WITH monthly AS (
  SELECT STRFTIME('%Y-%m', paid_on) AS month, SUM(amount) AS revenue
  FROM payments
  WHERE status = 'paid'
  GROUP BY STRFTIME('%Y-%m', paid_on)
)
SELECT month, revenue,
       revenue - LAG(revenue) OVER (ORDER BY month) AS change
FROM monthly
ORDER BY month;
