SELECT COALESCE(SUM(amount), 0)
FROM payments
WHERE user_id = 2 AND status = 'refunded';
