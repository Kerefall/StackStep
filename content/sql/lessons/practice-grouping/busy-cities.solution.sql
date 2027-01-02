SELECT city,
       COUNT(*) AS people,
       MIN(registered_at) AS first_registration
FROM customers
WHERE registered_at < '2024-05-01'
  AND city IS NOT NULL
GROUP BY city
HAVING COUNT(*) >= 2
ORDER BY people DESC, city;
