SELECT STRFTIME('%Y-%m', o.created_at) AS month,
       COUNT(*) AS orders_count
FROM orders AS o
WHERE o.status = 'delivered'
GROUP BY STRFTIME('%Y-%m', o.created_at)
ORDER BY month;
