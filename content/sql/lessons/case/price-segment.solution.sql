SELECT name, price,
       CASE
         WHEN price < 1000 THEN 'эконом'
         WHEN price <= 3000 THEN 'стандарт'
         ELSE 'премиум'
       END AS segment
FROM products;
