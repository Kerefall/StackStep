SELECT status, COUNT(promo_code) AS with_promo
FROM orders
GROUP BY status
ORDER BY status;
