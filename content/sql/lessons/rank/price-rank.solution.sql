SELECT DENSE_RANK() OVER (ORDER BY price DESC) AS place, name, price
FROM products
WHERE stock > 0
ORDER BY place, id;
