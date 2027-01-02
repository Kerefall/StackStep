SELECT id, 'выдана' AS event, loaned_on AS event_date
FROM loans
WHERE reader_id = 1;
