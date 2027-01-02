SELECT c.name,
       SUM(i.quantity) AS units,
       SUM(i.quantity * i.price) AS revenue
FROM orders AS o
JOIN order_items AS i ON i.order_id = o.id
JOIN products AS p ON p.id = i.product_id
JOIN categories AS c ON c.id = p.category_id
WHERE o.status = 'delivered'
GROUP BY c.id, c.name
ORDER BY revenue DESC;
