SELECT a.city, a.name, b.name
FROM customers AS a
JOIN customers AS b ON b.city = a.city
                   AND a.id < b.id
ORDER BY a.id, b.id;
