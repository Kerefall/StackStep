SELECT p.category_id, SUM(p.stock) AS stock, SUM(i.quantity) AS sold
FROM products AS p
LEFT JOIN order_items AS i ON i.product_id = p.id
WHERE p.category_id IN (2, 7)
GROUP BY p.category_id
ORDER BY p.category_id;
