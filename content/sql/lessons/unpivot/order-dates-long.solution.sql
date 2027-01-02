SELECT id, 'выдана' AS event, loaned_on AS event_date
FROM loans
WHERE reader_id = 1
UNION ALL
SELECT id, 'возвращена', returned_on
FROM loans
WHERE reader_id = 1 AND returned_on IS NOT NULL
ORDER BY event_date, id;
