SELECT c.id, c.name,
       (SELECT MAX(o.created_at) FROM orders AS o) AS last_order
FROM customers AS c
ORDER BY c.id;
