SELECT id, name
FROM customers
WHERE STRFTIME('%Y', registered_at) = '2023'
  AND STRFTIME('%m', registered_at) >= '07';
