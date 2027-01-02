SELECT r.name, l.due_on
FROM loans AS l
JOIN readers AS r ON r.id = l.reader_id;
