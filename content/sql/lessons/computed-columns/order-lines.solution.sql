SELECT order_id, product_id, quantity * price AS line_total
FROM order_items
WHERE quantity * price >= 4000
ORDER BY line_total DESC, order_id;
