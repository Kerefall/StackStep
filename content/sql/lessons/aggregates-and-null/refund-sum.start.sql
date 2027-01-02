SELECT SUM(amount)
FROM payments
WHERE user_id = 2 AND status = 'refunded';
