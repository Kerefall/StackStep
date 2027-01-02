SELECT user_id
FROM views
WHERE watched_on >= '2024-01-01' AND watched_on < '2024-02-01'
EXCEPT
SELECT user_id
FROM views
WHERE watched_on >= '2024-03-01' AND watched_on < '2024-04-01';
