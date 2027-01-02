SELECT a.name,
       COUNT(b.id) AS books_count,
       COALESCE(SUM(b.pages), 0) AS pages_total
FROM authors AS a
LEFT JOIN book_authors AS ba ON ba.author_id = a.id
LEFT JOIN books AS b ON b.id = ba.book_id
GROUP BY a.id, a.name
ORDER BY books_count DESC, a.name;
