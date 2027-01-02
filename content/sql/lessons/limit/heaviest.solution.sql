SELECT name, weight_g
FROM products
WHERE stock > 0 AND weight_g IS NOT NULL
ORDER BY weight_g DESC, id
LIMIT 5;
