SELECT p.id, p.name, p.stock
FROM products AS p
JOIN order_items AS i ON i.product_id = p.id;
