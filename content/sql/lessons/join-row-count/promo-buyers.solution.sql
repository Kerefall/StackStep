SELECT DISTINCT c.id, c.name, c.city
FROM customers AS c
JOIN orders AS o ON o.customer_id = c.id
WHERE o.promo_code IS NOT NULL
  AND o.status <> 'cancelled';
