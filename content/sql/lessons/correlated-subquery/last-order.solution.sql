SELECT c.id, c.name,
       (SELECT MAX(o.created_at)
        FROM orders AS o
        WHERE o.customer_id = c.id) AS last_order
FROM customers AS c
ORDER BY c.id;
