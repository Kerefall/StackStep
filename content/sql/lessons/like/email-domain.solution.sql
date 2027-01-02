SELECT name, email, city
FROM customers
WHERE email LIKE '%@example.com'
  AND city <> 'Москва';
