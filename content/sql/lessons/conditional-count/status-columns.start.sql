SELECT COUNT(*) AS delivered
FROM orders
WHERE created_at >= '2024-03-01';
