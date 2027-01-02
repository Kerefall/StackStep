SELECT name, price, stock
FROM products
WHERE stock = 0
   OR (price BETWEEN 2000 AND 5000 AND stock < 15);
