SELECT id, name, price
FROM products
WHERE price > 2490
   OR (price = 2490 AND id > 9)
ORDER BY price, id
LIMIT 3;
