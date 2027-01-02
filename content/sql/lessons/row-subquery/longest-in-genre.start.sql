SELECT genre, title, pages
FROM books
WHERE pages IN (SELECT MAX(pages) FROM books);
