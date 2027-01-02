SELECT name || ' <' || email || '>'
FROM customers
WHERE email IS NOT NULL;
