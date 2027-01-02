SELECT id, name
FROM products
WHERE category_id NOT IN (2, 7, NULL)
ORDER BY id;
