SELECT id, promo_code
FROM orders
WHERE created_at >= '2024-04-01'
  AND (promo_code <> 'SUMMER' OR promo_code IS NULL);
