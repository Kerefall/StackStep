SELECT p.category_id, SUM(p.stock) AS stock, SUM(s.sold) AS sold
FROM products AS p
LEFT JOIN (SELECT product_id, SUM(quantity) AS sold FROM order_items GROUP BY product_id) AS s
  ON s.product_id = p.id
WHERE p.category_id IN (2, 7)
GROUP BY p.category_id
ORDER BY p.category_id;
