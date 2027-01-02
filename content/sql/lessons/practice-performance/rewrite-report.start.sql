SELECT b.id,
       (SELECT COUNT(*) FROM loans AS l
        WHERE l.book_id = b.id AND STRFTIME('%Y', l.loaned_on) = '2024'),
       (SELECT MAX(l.loaned_on) FROM loans AS l
        WHERE l.book_id = b.id AND STRFTIME('%Y', l.loaned_on) = '2024')
FROM books AS b
ORDER BY b.id;
