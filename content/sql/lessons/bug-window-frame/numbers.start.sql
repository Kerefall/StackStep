SELECT id, created_at,
       COUNT(*) OVER (ORDER BY created_at) AS order_no
FROM orders
ORDER BY created_at, id;
