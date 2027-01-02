SELECT id, delivered_at
FROM orders
WHERE status = 'delivered' AND promo_code IS NOT NULL;
