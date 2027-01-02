SELECT created_at, COUNT(*)
FROM orders
WHERE status = 'delivered'
GROUP BY created_at;
