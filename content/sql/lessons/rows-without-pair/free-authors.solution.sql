SELECT a.name
FROM authors AS a
LEFT JOIN book_authors AS ba ON ba.author_id = a.id
WHERE ba.author_id IS NULL;
