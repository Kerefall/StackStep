SELECT order_id, SUM(quantity * price) AS total
FROM order_items
GROUP BY order_id;
