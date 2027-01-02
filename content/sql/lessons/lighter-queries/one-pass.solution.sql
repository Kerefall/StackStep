SELECT c.id,
       COUNT(o.id) AS orders_count,
       MIN(o.created_at) AS first_order,
       MAX(o.created_at) AS last_order
FROM customers AS c
LEFT JOIN orders AS o ON o.customer_id = c.id
GROUP BY c.id
ORDER BY c.id;
