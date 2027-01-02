SELECT status, SUM(amount) AS total
FROM payments
GROUP BY status
ORDER BY status;
