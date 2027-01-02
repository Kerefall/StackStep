SELECT p.id, p.name, COUNT(i.order_id) AS order_lines
FROM products AS p
LEFT JOIN order_items AS i ON i.product_id = p.id
GROUP BY p.id, p.name
ORDER BY p.id;
