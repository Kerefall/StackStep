SELECT c.id, c.name, COUNT(o.id) AS spring_orders
FROM customers AS c
LEFT JOIN orders AS o ON o.customer_id = c.id
WHERE o.promo_code = 'SPRING'
GROUP BY c.id, c.name
ORDER BY c.id;
