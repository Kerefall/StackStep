SELECT id, delivered_at, DATE(delivered_at, '+14 days')
FROM orders
WHERE status = 'delivered' AND promo_code IS NOT NULL;
