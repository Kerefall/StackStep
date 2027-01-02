SELECT id, name, stock
FROM products
WHERE (name LIKE 'Кружка%' OR name LIKE 'Чайник%')
  AND stock > 0;
