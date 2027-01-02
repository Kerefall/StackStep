SELECT order_id, SUM(quantity * price) AS total
FROM order_items
GROUP BY order_id
HAVING SUM(quantity * price) >= 5000
ORDER BY total DESC;
