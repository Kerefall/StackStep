SELECT city, COUNT(*) AS people
FROM customers
GROUP BY city;
