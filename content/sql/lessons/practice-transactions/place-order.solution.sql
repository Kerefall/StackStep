BEGIN;
INSERT INTO orders (id, customer_id, status, created_at)
VALUES (119, 11, 'new', '2024-07-01');

INSERT INTO order_items (order_id, product_id, quantity, price)
SELECT 119, id, 2, price
FROM products
WHERE id = 4;

UPDATE products
SET stock = stock - 2
WHERE id = 4;
COMMIT;
