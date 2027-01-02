WITH ranked AS (
  SELECT user_id, paid_on, status,
         ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY paid_on DESC, id DESC) AS n
  FROM payments
)
SELECT u.name, r.paid_on, r.status
FROM ranked AS r
JOIN users AS u ON u.id = r.user_id
WHERE r.n = 1 AND r.status <> 'paid'
ORDER BY u.name;
