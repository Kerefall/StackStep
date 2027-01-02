SELECT name
FROM readers
WHERE id IN (SELECT l.reader_id
             FROM loans AS l
             JOIN books AS b ON b.id = l.book_id
             WHERE b.genre = 'фантастика');
