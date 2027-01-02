CREATE VIEW active_loans AS
SELECT r.name AS reader, b.title, l.due_on
FROM loans AS l
JOIN readers AS r ON r.id = l.reader_id
JOIN books AS b ON b.id = l.book_id
WHERE l.returned_on IS NULL;
