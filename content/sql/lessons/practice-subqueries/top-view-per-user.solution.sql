SELECT v.user_id, v.id, v.minutes
FROM views AS v
WHERE v.minutes = (SELECT MAX(x.minutes)
                   FROM views AS x
                   WHERE x.user_id = v.user_id)
ORDER BY v.user_id, v.id;
