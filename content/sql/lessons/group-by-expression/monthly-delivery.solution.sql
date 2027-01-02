SELECT STRFTIME('%Y-%m', created_at) AS month,
       COUNT(*) AS delivered,
       ROUND(AVG(JULIANDAY(delivered_at) - JULIANDAY(created_at)), 1) AS avg_days
FROM orders
WHERE status = 'delivered'
GROUP BY STRFTIME('%Y-%m', created_at)
ORDER BY month;
