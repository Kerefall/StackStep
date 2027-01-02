SELECT name
FROM readers
WHERE id IN (SELECT reader_id FROM loans);
