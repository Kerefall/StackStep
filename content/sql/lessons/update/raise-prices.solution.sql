UPDATE products
SET price = ROUND(price * 1.12)
WHERE category_id = 2;
