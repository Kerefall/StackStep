SELECT name,
       price * stock AS stock_value,
       CASE
         WHEN stock = 0 THEN 'закончился'
         WHEN stock < 15 THEN 'мало'
         ELSE 'достаточно'
       END AS state
FROM products
ORDER BY stock_value DESC, id;
