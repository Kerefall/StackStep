SELECT id, '#' || LOWER(promo_code)
FROM orders
WHERE promo_code IS NOT NULL;
