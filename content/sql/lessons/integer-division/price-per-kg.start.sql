SELECT name, price * 1000 / weight_g
FROM products
WHERE weight_g IS NOT NULL;
