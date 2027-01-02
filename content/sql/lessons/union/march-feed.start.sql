SELECT created_at, 'создан', id
FROM orders
WHERE created_at >= '2024-03-01' AND created_at < '2024-04-01';
