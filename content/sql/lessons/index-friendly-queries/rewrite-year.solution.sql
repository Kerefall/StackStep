SELECT id, name, registered_at
FROM customers
WHERE registered_at >= '2023-07-01'
  AND registered_at < '2024-01-01';
