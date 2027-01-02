SELECT o.customer_id
FROM orders AS o
JOIN order_items AS i ON i.order_id = o.id
WHERE i.product_id = 1
INTERSECT
SELECT o.customer_id
FROM orders AS o
JOIN order_items AS i ON i.order_id = o.id
WHERE i.product_id = 2;
