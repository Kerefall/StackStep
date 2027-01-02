SELECT id, name, category_id
FROM products
WHERE category_id NOT IN (2, 3);
