SELECT c.id, c.name, COALESCE(r.name, 'пришёл сам')
FROM customers AS c
LEFT JOIN customers AS r ON r.id = c.referred_by
ORDER BY c.id;
