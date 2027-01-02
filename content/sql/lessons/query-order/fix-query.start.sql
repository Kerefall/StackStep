SELECT genre, COUNT(*) AS books_count
FROM books
WHERE year >= 2000 AND COUNT(*) >= 2 AND genre IS NOT NULL
GROUP BY genre
ORDER BY books_count DESC, genre;
