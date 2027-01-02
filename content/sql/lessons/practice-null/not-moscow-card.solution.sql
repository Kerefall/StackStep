SELECT name, COALESCE(city, 'неизвестно')
FROM customers
WHERE city <> 'Москва' OR city IS NULL;
