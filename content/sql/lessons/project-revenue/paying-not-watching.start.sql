SELECT u.name, p.paid_on, p.status
FROM payments AS p
JOIN users AS u ON u.id = p.user_id
WHERE p.status <> 'paid'
ORDER BY u.name;
