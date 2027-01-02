SELECT genre, title, pages
FROM books
WHERE (genre, pages) IN (
  SELECT genre, MAX(pages)
  FROM books
  GROUP BY genre
);
