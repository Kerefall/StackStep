SELECT a.name, COUNT(*) AS books_count
FROM authors AS a
JOIN book_authors AS ba ON ba.author_id = a.id
GROUP BY a.id, a.name;
