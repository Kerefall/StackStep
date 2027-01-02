SELECT status, SUM(amount) AS total
FROM payments
GROUP BY status
UNION ALL
SELECT 'итого', SUM(amount)
FROM payments
ORDER BY status;
