SELECT id, name, city
FROM customers
WHERE city <> 'Москва' OR city IS NULL
ORDER BY id;
