UPDATE products
SET stock = stock - (SELECT i.quantity
                     FROM order_items AS i
                     WHERE i.order_id = 117 AND i.product_id = products.id)
WHERE id IN (SELECT product_id FROM order_items WHERE order_id = 117);
