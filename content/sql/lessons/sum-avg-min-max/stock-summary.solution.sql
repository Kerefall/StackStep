SELECT COUNT(*) AS products_count,
       SUM(price * stock) AS stock_value,
       ROUND(AVG(price), 2) AS avg_price
FROM products
WHERE stock > 0;
