SELECT id,
       COALESCE(email, 'нет почты'),
       COALESCE(city, 'не указан')
FROM customers;
