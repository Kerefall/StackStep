INSERT INTO orders (id, customer_id, status, created_at)
VALUES (200, 2, 'new', '2024-06-20');

INSERT INTO order_items (order_id, product_id, quantity, price)
SELECT 200, i.product_id, i.quantity, p.price
FROM order_items AS i
JOIN products AS p ON p.id = i.product_id
WHERE i.order_id = 102;
