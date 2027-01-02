SELECT c.id,
       (SELECT COUNT(*) FROM orders AS o WHERE o.customer_id = c.id) AS orders_count
FROM customers AS c
ORDER BY c.id;
