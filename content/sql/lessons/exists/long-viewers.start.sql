SELECT u.name
FROM users AS u
WHERE EXISTS (SELECT 1 FROM views WHERE minutes > 100);
