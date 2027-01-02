SELECT p.name, c.name
FROM products AS p
JOIN categories AS c ON c.id = p.category_id
ORDER BY p.id;
