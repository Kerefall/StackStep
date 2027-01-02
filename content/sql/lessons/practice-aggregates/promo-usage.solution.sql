SELECT COUNT(*),
       COUNT(promo_code),
       COUNT(DISTINCT promo_code),
       ROUND(COUNT(promo_code) * 100.0 / COUNT(*), 1)
FROM orders;
