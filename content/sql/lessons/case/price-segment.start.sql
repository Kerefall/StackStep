SELECT name, price,
       CASE
         WHEN price < 1000 THEN 'эконом'
       END AS segment
FROM products;
