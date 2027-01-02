SELECT c.name, p.name, p.price
FROM products AS p
JOIN categories AS c ON c.id = p.category_id
WHERE p.stock > 0
ORDER BY c.name, p.price, p.id;
