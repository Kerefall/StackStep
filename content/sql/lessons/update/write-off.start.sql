UPDATE products
SET stock = stock - 1
WHERE id IN (SELECT product_id FROM order_items WHERE order_id = 117);
