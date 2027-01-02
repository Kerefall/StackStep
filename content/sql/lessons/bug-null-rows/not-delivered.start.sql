SELECT id, status, created_at
FROM orders
WHERE delivered_at = NULL
ORDER BY id;
