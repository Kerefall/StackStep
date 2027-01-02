SELECT id, status, created_at
FROM orders
WHERE delivered_at IS NULL
ORDER BY id;
