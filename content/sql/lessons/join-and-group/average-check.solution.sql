SELECT STRFTIME('%Y-%m', o.created_at) AS month,
       COUNT(DISTINCT o.id) AS orders_count,
       SUM(i.quantity * i.price) AS revenue,
       ROUND(SUM(i.quantity * i.price) * 1.0 / COUNT(DISTINCT o.id), 2) AS avg_check
FROM orders AS o
JOIN order_items AS i ON i.order_id = o.id
WHERE o.status = 'delivered'
GROUP BY STRFTIME('%Y-%m', o.created_at)
ORDER BY month;
