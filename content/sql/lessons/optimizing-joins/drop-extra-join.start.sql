SELECT o.status, SUM(i.quantity * i.price) AS revenue
FROM orders AS o
JOIN customers AS c ON c.id = o.customer_id
JOIN order_items AS i ON i.order_id = o.id
JOIN products AS p ON p.id = i.product_id
LEFT JOIN categories AS g ON g.id = p.category_id
GROUP BY o.status
ORDER BY o.status;
