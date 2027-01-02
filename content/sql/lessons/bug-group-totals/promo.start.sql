SELECT status, COUNT(*) AS with_promo
FROM orders
GROUP BY status
ORDER BY status;
