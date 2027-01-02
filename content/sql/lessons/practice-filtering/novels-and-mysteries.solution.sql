SELECT title, genre, year, pages
FROM books
WHERE genre IN ('роман', 'детектив')
  AND pages BETWEEN 300 AND 420
  AND year >= 2000;
