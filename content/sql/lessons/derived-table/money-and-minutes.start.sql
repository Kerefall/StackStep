SELECT u.name, SUM(v.minutes), SUM(p.amount)
FROM users AS u
LEFT JOIN views AS v ON v.user_id = u.id
LEFT JOIN payments AS p ON p.user_id = u.id AND p.status = 'paid'
GROUP BY u.id, u.name
ORDER BY u.id;
