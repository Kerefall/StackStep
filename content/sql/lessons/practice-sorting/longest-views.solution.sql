SELECT id, user_id, minutes
FROM views
WHERE watched_on >= '2024-02-01' AND watched_on < '2024-03-01'
ORDER BY minutes DESC, id
LIMIT 5;
