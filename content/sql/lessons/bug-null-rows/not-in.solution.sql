SELECT id, name
FROM products
WHERE category_id NOT IN (2, 7)
ORDER BY id;
