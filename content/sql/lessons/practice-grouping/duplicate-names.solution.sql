SELECT name, COUNT(*)
FROM customers
GROUP BY name
HAVING COUNT(*) > 1;
