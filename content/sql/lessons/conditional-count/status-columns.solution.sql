SELECT SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) AS delivered,
       SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled,
       SUM(CASE WHEN status IN ('new', 'shipped') THEN 1 ELSE 0 END) AS active
FROM orders
WHERE created_at >= '2024-03-01';
