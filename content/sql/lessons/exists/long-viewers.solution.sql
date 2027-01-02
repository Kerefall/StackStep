SELECT u.name
FROM users AS u
WHERE EXISTS (SELECT 1
              FROM views AS v
              WHERE v.user_id = u.id
                AND v.minutes > 100);
