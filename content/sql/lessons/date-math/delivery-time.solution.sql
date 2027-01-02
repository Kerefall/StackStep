SELECT id,
       CAST(JULIANDAY(delivered_at) - JULIANDAY(created_at) AS INTEGER) AS days
FROM orders
WHERE JULIANDAY(delivered_at) - JULIANDAY(created_at) > 4
ORDER BY days DESC, id;
