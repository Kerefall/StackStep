SELECT name, ROUND(price * 0.925, 1)
FROM products
WHERE category_id = 7;
