SELECT STRFTIME('%Y-%m', paid_on) AS month,
       SUM(amount) AS revenue
FROM payments
WHERE status = 'paid'
GROUP BY STRFTIME('%Y-%m', paid_on)
ORDER BY month;
