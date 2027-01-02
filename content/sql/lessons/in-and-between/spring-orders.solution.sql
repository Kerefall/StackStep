SELECT id, created_at, promo_code
FROM orders
WHERE created_at >= '2024-03-01' AND created_at < '2024-06-01'
  AND promo_code IN ('SPRING', 'LOVE14');
