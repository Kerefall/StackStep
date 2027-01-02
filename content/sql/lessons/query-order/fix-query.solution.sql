SELECT genre, COUNT(*) AS books_count
FROM books
WHERE year >= 2000 AND genre IS NOT NULL
GROUP BY genre
HAVING COUNT(*) >= 2
ORDER BY books_count DESC, genre;
