SELECT name || ' — ' || ROUND(price * 0.925, 1) || ' руб.'
FROM products
WHERE category_id = 7;
