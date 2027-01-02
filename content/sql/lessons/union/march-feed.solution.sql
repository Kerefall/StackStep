SELECT created_at AS event_date, 'создан' AS event, id AS order_id
FROM orders
WHERE created_at >= '2024-03-01' AND created_at < '2024-04-01'
UNION ALL
SELECT delivered_at, 'доставлен', id
FROM orders
WHERE delivered_at >= '2024-03-01' AND delivered_at < '2024-04-01'
ORDER BY event_date, order_id, event;
