SELECT u.name, COUNT(DISTINCT v.id), COUNT(DISTINCT p.id)
FROM users AS u
JOIN views AS v ON v.user_id = u.id
JOIN payments AS p ON p.user_id = u.id
GROUP BY u.id, u.name
ORDER BY u.id;
