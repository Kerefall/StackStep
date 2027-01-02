SELECT p.name, COALESCE(c.name, 'без категории')
FROM products AS p
LEFT JOIN categories AS c ON c.id = p.category_id
ORDER BY p.id;
