SELECT u.name, COALESCE(v.minutes, 0), COALESCE(p.amount, 0)
FROM users AS u
LEFT JOIN (SELECT user_id, SUM(minutes) AS minutes
           FROM views
           GROUP BY user_id) AS v ON v.user_id = u.id
LEFT JOIN (SELECT user_id, SUM(amount) AS amount
           FROM payments
           WHERE status = 'paid'
           GROUP BY user_id) AS p ON p.user_id = u.id
ORDER BY u.id;
