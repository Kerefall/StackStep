SELECT c.name,
       COUNT(p.id) AS products_count,
       COALESCE(SUM(p.stock), 0) AS total_stock
FROM categories AS c
LEFT JOIN products AS p ON p.category_id = c.id
GROUP BY c.id, c.name
ORDER BY c.id;
