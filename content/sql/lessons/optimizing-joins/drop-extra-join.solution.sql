SELECT o.status,
       SUM(i.quantity * i.price) AS revenue,
       COUNT(DISTINCT o.id) AS orders_count
FROM orders AS o
JOIN order_items AS i ON i.order_id = o.id
GROUP BY o.status
ORDER BY o.status;
