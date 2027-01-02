SELECT p.name, p.category_id, p.price
FROM products AS p
WHERE p.price > (SELECT AVG(price) FROM products);
