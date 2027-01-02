SELECT c.name, COUNT(*) AS products_count
FROM categories AS c
JOIN products AS p ON p.category_id = c.id
GROUP BY c.id, c.name
ORDER BY c.id;
