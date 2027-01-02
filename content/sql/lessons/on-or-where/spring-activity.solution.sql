SELECT c.id, c.name, COUNT(o.id) AS orders_count
FROM customers AS c
LEFT JOIN orders AS o ON o.customer_id = c.id
                     AND o.created_at >= '2024-03-01'
                     AND o.created_at < '2024-06-01'
                     AND o.status <> 'cancelled'
GROUP BY c.id, c.name
ORDER BY orders_count DESC, c.id;
