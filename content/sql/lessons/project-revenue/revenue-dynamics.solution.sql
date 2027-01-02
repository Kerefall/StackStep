WITH monthly AS (
  SELECT STRFTIME('%Y-%m', paid_on) AS month,
         SUM(amount) AS revenue,
         COUNT(DISTINCT user_id) AS payers
  FROM payments
  WHERE status = 'paid'
  GROUP BY STRFTIME('%Y-%m', paid_on)
)
SELECT month, revenue,
       SUM(revenue) OVER (ORDER BY month) AS running_total,
       payers,
       ROUND(revenue * 1.0 / payers, 2) AS revenue_per_payer
FROM monthly
ORDER BY month;
